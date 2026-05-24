import { Injectable, signal } from '@angular/core';
import {
  DEFAULT_PARTICIPANTS,
  DEFAULT_ROOMS,
  DEFAULT_TASKS,
  Apartment,
  ApartmentAction,
  AuthProvider,
  Participant,
  Room,
  RoomDraft,
  Task,
  TaskDraft,
  TaskUpdate,
  UserProfile,
  UserRegistration,
  createIsoDate,
  getOverdueDays
} from './models';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  readonly tasks = signal<Task[]>(DEFAULT_TASKS.map((task) => ({ ...task })));
  readonly rooms = signal<Room[]>(this.createDefaultRooms());
  readonly participants = signal<Participant[]>(DEFAULT_PARTICIPANTS);
  readonly apartment = signal<Apartment | null>(null);
  readonly onboardingStep = signal(0);
  readonly registration = signal<UserRegistration | null>(null);
  readonly userProfile = signal<UserProfile | null>(null);
  readonly apartmentAction = signal<ApartmentAction | null>(null);
  readonly inviteCode = signal('');
  readonly showQuickAdd = signal(false);
  readonly quickAddRoomId = signal<string | null>(null);

  nextOnboardingStep(): void {
    this.onboardingStep.update((step) => Math.min(step + 1, 3));
  }

  register(provider: AuthProvider, email: string | null = null): void {
    this.registration.set({ provider, email });
  }

  completeProfile(profile: UserProfile): void {
    this.userProfile.set(profile);
  }

  chooseApartmentAction(action: ApartmentAction, inviteCode = ''): void {
    this.apartmentAction.set(action);
    this.inviteCode.set(inviteCode.trim());
  }

  startApartmentCreation(): void {
    const code = this.generateApartmentCode();

    this.apartmentAction.set('create');
    this.inviteCode.set('');
    this.apartment.set({ code, connected: false });
    this.rooms.set(this.createDefaultRooms());
  }

  finishApartmentCreation(): void {
    const currentApartment = this.apartment();

    this.apartment.set({
      code: currentApartment?.code ?? this.generateApartmentCode(),
      connected: true
    });
    this.apartmentAction.set('create');
  }

  async connectApartmentByCode(inviteCode: string): Promise<boolean> {
    const normalizedCode = inviteCode.trim().toUpperCase();
    const isValid = await this.validateInviteCode(normalizedCode);

    if (!isValid) {
      return false;
    }

    this.apartmentAction.set('join');
    this.inviteCode.set(normalizedCode);
    this.apartment.set({ code: normalizedCode, connected: true });
    return true;
  }

  async validateInviteCode(inviteCode: string): Promise<boolean> {
    void inviteCode;
    return true;
  }

  addRoom(roomDraft: RoomDraft): void {
    this.rooms.update((rooms) => [
      ...rooms,
      {
        ...roomDraft,
        id: this.createId()
      }
    ]);
  }

  updateRoom(roomId: string, roomDraft: RoomDraft): void {
    if (roomId === 'general') {
      return;
    }

    this.rooms.update((rooms) =>
      rooms.map((room) => (room.id === roomId ? { ...room, ...roomDraft } : room))
    );
  }

  deleteRoom(roomId: string): void {
    if (roomId === 'general') {
      return;
    }

    this.rooms.update((rooms) => rooms.filter((room) => room.id !== roomId));
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.roomId === roomId ? { ...task, roomId: null } : task))
    );
  }

  openQuickAdd(roomId: string | null = null): void {
    this.quickAddRoomId.set(roomId);
    this.showQuickAdd.set(true);
  }

  closeQuickAdd(): void {
    this.showQuickAdd.set(false);
  }

  addTask(taskData: TaskDraft): void {
    const createdAt = createIsoDate();
    const newTask: Task = {
      ...taskData,
      id: this.createId(),
      createdAt,
      overduedays: getOverdueDays(taskData.dueDate, taskData.completed)
    };

    this.tasks.update((tasks) => [newTask, ...tasks]);
  }

  updateTask(taskId: string, updates: TaskUpdate): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }

        const nextTask = {
          ...task,
          ...updates
        };

        return {
          ...nextTask,
          overduedays: getOverdueDays(nextTask.dueDate, nextTask.completed)
        };
      })
    );
  }

  toggleTask(taskId: string): void {
    this.tasks.update((tasks) =>
      tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              overduedays: getOverdueDays(task.dueDate, !task.completed)
            }
          : task
      )
    );
  }

  assignTask(taskId: string, assigneeId: string | null): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === taskId ? { ...task, assigneeId } : task))
    );
  }

  deleteTask(taskId: string): void {
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== taskId));
  }

  findTask(taskId: string | null): Task | undefined {
    if (!taskId) {
      return undefined;
    }

    return this.tasks().find((task) => task.id === taskId);
  }

  findRoom(roomId: string | null): Room | undefined {
    if (!roomId) {
      return undefined;
    }

    return this.rooms().find((room) => room.id === roomId);
  }

  findParticipant(participantId: string | null): Participant | undefined {
    if (!participantId) {
      return undefined;
    }

    return this.participants().find((participant) => participant.id === participantId);
  }

  private createId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
  }

  private createDefaultRooms(): Room[] {
    return DEFAULT_ROOMS.map((room) => ({ ...room }));
  }

  private generateApartmentCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 6 }, () =>
      alphabet[Math.floor(Math.random() * alphabet.length)]
    ).join('');
  }
}
