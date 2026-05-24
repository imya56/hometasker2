import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  LucideArrowLeft,
  LucideCalendar,
  LucideMapPin,
  LucideTag,
  LucideTrash2,
  LucideUser
} from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { Task, TaskType } from '../core/models';

@Component({
  selector: 'app-task-details-screen',
  imports: [
    FormsModule,
    NgClass,
    LucideArrowLeft,
    LucideCalendar,
    LucideMapPin,
    LucideTag,
    LucideTrash2,
    LucideUser
  ],
  template: `
    @if (task(); as task) {
      <div class="screen-page flex flex-col min-h-screen bg-background safe-area-top safe-area-bottom">
        <header class="px-6 pt-6 pb-4">
          <div class="flex items-center justify-between animate-fade-up">
            <button
              type="button"
              (click)="goBack()"
              class="w-10 h-10 rounded-full bg-card flex items-center justify-center"
              aria-label="Go back"
            >
              <svg lucideArrowLeft class="w-5 h-5 text-foreground" aria-hidden="true"></svg>
            </button>

            <button
              type="button"
              (click)="removeTask(task.id)"
              class="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center"
              aria-label="Delete task"
            >
              <svg lucideTrash2 class="w-5 h-5 text-destructive" aria-hidden="true"></svg>
            </button>
          </div>
        </header>

        <div class="flex-1 px-6 pb-8">
          <div class="animate-fade-up">
            <div class="mb-8">
              <h1
                class="text-2xl font-semibold text-foreground mb-2"
                [ngClass]="task.completed ? 'line-through opacity-50' : ''"
              >
                {{ task.title }}
              </h1>
              @if (task.overduedays && !task.completed) {
                <p class="text-sm text-destructive">
                  Overdue by {{ task.overduedays }}
                  {{ task.overduedays === 1 ? 'day' : 'days' }}
                </p>
              }
            </div>

            <div class="space-y-3">
              <button
                type="button"
                (click)="openAssign(task.id)"
                class="w-full flex items-center gap-4 p-4 bg-card rounded-2xl text-left animate-list-in [animation-delay:100ms]"
              >
                <div class="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  @if (assignee(); as assignee) {
                    <span
                      class="w-full h-full rounded-full flex items-center justify-center text-sm font-medium text-primary-foreground"
                      [ngClass]="assignee.color"
                    >
                      {{ assignee.avatar }}
                    </span>
                  } @else {
                    <svg lucideUser class="w-5 h-5 text-muted-foreground" aria-hidden="true"></svg>
                  }
                </div>
                <div class="flex-1">
                  <p class="text-xs text-muted-foreground">Assigned to</p>
                  <p class="font-medium text-foreground">
                    {{ assignee()?.name ?? 'Unassigned' }}
                  </p>
                </div>
              </button>

              <div class="flex items-center gap-4 p-4 bg-card rounded-2xl animate-list-in [animation-delay:150ms]">
                <div class="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  @if (room(); as room) {
                    <span class="text-lg">{{ room.icon }}</span>
                  } @else {
                    <svg lucideMapPin class="w-5 h-5 text-muted-foreground" aria-hidden="true"></svg>
                  }
                </div>
                <div>
                  <p class="text-xs text-muted-foreground">Room</p>
                  <p class="font-medium text-foreground">{{ room()?.name ?? 'General' }}</p>
                </div>
              </div>

              <div class="flex items-center gap-4 p-4 bg-card rounded-2xl animate-list-in [animation-delay:200ms]">
                <div class="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <svg lucideTag class="w-5 h-5 text-muted-foreground" aria-hidden="true"></svg>
                </div>
                <div>
                  <p class="text-xs text-muted-foreground">Type</p>
                  <p class="font-medium text-foreground">{{ typeLabel[task.type] }}</p>
                </div>
              </div>

              @if (task.dueDate) {
                <div class="flex items-center gap-4 p-4 bg-card rounded-2xl animate-list-in [animation-delay:250ms]">
                  <div class="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <svg lucideCalendar class="w-5 h-5 text-muted-foreground" aria-hidden="true"></svg>
                  </div>
                  <div>
                    <p class="text-xs text-muted-foreground">Due</p>
                    <p class="font-medium text-foreground">{{ formatDueDate(task.dueDate) }}</p>
                  </div>
                </div>
              }

              <div class="p-4 bg-card rounded-2xl space-y-4 animate-list-in [animation-delay:300ms]">
                <div>
                  <p class="text-xs text-muted-foreground mb-2">Recurrence</p>
                  <div class="flex gap-2">
                    @for (type of taskTypes; track type.value) {
                      <button
                        type="button"
                        (click)="editedType.set(type.value)"
                        class="flex-1 rounded-xl py-2.5 text-sm font-medium transition-colors"
                        [ngClass]="editedType() === type.value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
                      >
                        {{ type.label }}
                      </button>
                    }
                  </div>
                </div>

                <div>
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-xs text-muted-foreground">Deadline</p>
                    @if (editedDueDate()) {
                      <button
                        type="button"
                        (click)="editedDueDate.set('')"
                        class="text-xs font-medium text-muted-foreground"
                      >
                        Clear
                      </button>
                    }
                  </div>
                  <input
                    type="date"
                    [ngModel]="editedDueDate()"
                    (ngModelChange)="editedDueDate.set($event)"
                    class="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none"
                  />
                </div>

                <button
                  type="button"
                  (click)="save(task.id)"
                  [disabled]="!hasChanges()"
                  class="w-full rounded-xl py-3 text-sm font-medium transition-colors"
                  [ngClass]="hasChanges() ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
                >
                  Save Changes
                </button>
              </div>

              <div class="p-4 bg-card rounded-2xl space-y-4 animate-list-in [animation-delay:350ms]">
                <div>
                  <p class="text-xs text-muted-foreground mb-1">Copy into other room</p>
                  <p class="text-sm text-foreground">Create this same task in one more room</p>
                </div>

                @if (availableCopyRooms().length > 0) {
                  <div class="flex gap-2 overflow-x-auto pb-2">
                    @for (roomOption of availableCopyRooms(); track roomOption.id) {
                      <button
                        type="button"
                        (click)="toggleCopyRoom(roomOption.id)"
                        class="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                        [ngClass]="copyRoomIds().includes(roomOption.id) ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground'"
                      >
                        {{ roomOption.icon }} {{ roomOption.name }}
                      </button>
                    }
                  </div>

                  <button
                    type="button"
                    (click)="copyToRooms(task)"
                    [disabled]="copyRoomIds().length === 0"
                    class="w-full rounded-xl py-3 text-sm font-medium transition-colors"
                    [ngClass]="copyRoomIds().length > 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
                  >
                    Add To Selected Rooms
                  </button>
                } @else {
                  <p class="text-sm text-muted-foreground">
                    No other rooms available for copying
                  </p>
                }
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 pb-8">
          <button
            type="button"
            (click)="state.toggleTask(task.id)"
            class="w-full py-4 rounded-2xl font-medium text-lg animate-fade-up [animation-delay:300ms]"
            [ngClass]="task.completed ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'"
          >
            {{ task.completed ? 'Mark as Incomplete' : 'Mark as Complete' }}
          </button>
        </div>
      </div>
    }
  `
})
export class TaskDetailsScreenComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly state = inject(AppStateService);

  private readonly taskId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('taskId'))),
    { initialValue: null }
  );

  readonly task = computed(() => this.state.findTask(this.taskId()));
  readonly room = computed(() => this.state.findRoom(this.task()?.roomId ?? null));
  readonly assignee = computed(() =>
    this.state.findParticipant(this.task()?.assigneeId ?? null)
  );
  readonly availableCopyRooms = computed(() =>
    this.state.rooms().filter((room) => room.id !== this.task()?.roomId && room.id !== 'general')
  );

  readonly editedType = signal<TaskType>('one-time');
  readonly editedDueDate = signal('');
  readonly copyRoomIds = signal<string[]>([]);

  readonly hasChanges = computed(() => {
    const task = this.task();
    if (!task) {
      return false;
    }

    return this.editedType() !== task.type || this.editedDueDate() !== (task.dueDate ?? '');
  });

  readonly taskTypes = [
    { value: 'one-time' as const, label: 'Once' },
    { value: 'daily' as const, label: 'Daily' },
    { value: 'weekly' as const, label: 'Weekly' }
  ];

  readonly typeLabel = {
    daily: 'Daily task',
    weekly: 'Weekly task',
    'one-time': 'One-time task'
  } as const;

  private readonly syncTaskState = effect(
    () => {
      const task = this.task();
      if (!task) {
        return;
      }

      this.editedType.set(task.type);
      this.editedDueDate.set(task.dueDate ?? '');
      this.copyRoomIds.set([]);
    },
    { allowSignalWrites: true }
  );

  goBack(): void {
    this.router.navigate(['/home']);
  }

  openAssign(taskId: string): void {
    this.router.navigate(['/task', taskId, 'assign']);
  }

  save(taskId: string): void {
    this.state.updateTask(taskId, {
      type: this.editedType(),
      dueDate: this.editedDueDate() || null
    });
  }

  removeTask(taskId: string): void {
    this.state.deleteTask(taskId);
    this.router.navigate(['/home']);
  }

  toggleCopyRoom(roomId: string): void {
    this.copyRoomIds.update((current) =>
      current.includes(roomId)
        ? current.filter((id) => id !== roomId)
        : [...current, roomId]
    );
  }

  copyToRooms(task: Task): void {
    for (const roomId of this.copyRoomIds()) {
      this.state.addTask({
        title: task.title,
        roomId,
        type: task.type,
        assigneeId: task.assigneeId,
        completed: false,
        dueDate: task.dueDate
      });
    }

    this.copyRoomIds.set([]);
  }

  formatDueDate(value: string): string {
    return new Date(value).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }
}
