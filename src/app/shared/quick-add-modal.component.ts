import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import {
  LucideCalendar,
  LucideRotateCcw,
  LucideX,
  LucideZap
} from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { TaskType } from '../core/models';

@Component({
  selector: 'app-quick-add-modal',
  imports: [FormsModule, NgClass, LucideCalendar, LucideRotateCcw, LucideX, LucideZap],
  template: `
    @if (state.showQuickAdd()) {
      <div
        class="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 animate-fade-in"
        (click)="close()"
      ></div>

      <div class="fixed inset-x-0 bottom-0 z-50 safe-area-bottom">
        <div class="bg-card rounded-t-3xl p-6 shadow-xl animate-slide-up">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-foreground">New Task</h2>
            <button
              type="button"
              (click)="close()"
              class="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
              aria-label="Close"
            >
              <svg lucideX class="w-4 h-4 text-muted-foreground" aria-hidden="true"></svg>
            </button>
          </div>

          <input
            type="text"
            [ngModel]="title()"
            (ngModelChange)="title.set($event)"
            (keydown.enter)="submit()"
            placeholder="What needs to be done?"
            autofocus
            class="w-full text-lg bg-transparent border-none outline-none placeholder:text-muted-foreground/50 mb-6"
          />

          <div class="mb-6">
            <p class="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Type</p>
            <div class="flex gap-2">
              @for (option of taskTypeOptions; track option.type) {
                <button
                  type="button"
                  (click)="taskType.set(option.type)"
                  class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-colors"
                  [ngClass]="taskType() === option.type ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
                >
                  @switch (option.type) {
                    @case ('one-time') {
                      <svg lucideZap class="w-4 h-4" aria-hidden="true"></svg>
                    }
                    @case ('daily') {
                      <svg lucideCalendar class="w-4 h-4" aria-hidden="true"></svg>
                    }
                    @default {
                      <svg lucideRotateCcw class="w-4 h-4" aria-hidden="true"></svg>
                    }
                  }
                  {{ option.label }}
                </button>
              }
            </div>
          </div>

          <div class="mb-6">
            <p class="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Room</p>
            <div class="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2">
              <button
                type="button"
                (click)="roomId.set(null)"
                class="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                [ngClass]="roomId() === null ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
              >
                🏠 General
              </button>
              @for (room of rooms(); track room.id) {
                <button
                  type="button"
                  (click)="roomId.set(room.id)"
                  class="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  [ngClass]="roomId() === room.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
                >
                  {{ room.icon }} {{ room.name }}
                </button>
              }
            </div>
          </div>

          <div class="mb-6 rounded-2xl bg-muted/50 p-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-foreground">Add to other room too</p>
                <p class="text-xs text-muted-foreground mt-1">
                  Create the same task in one more room right away
                </p>
              </div>
              <button
                type="button"
                (click)="toggleCopyMode()"
                class="relative h-7 w-12 rounded-full transition-colors"
                [ngClass]="copyToOtherRoom() ? 'bg-primary' : 'bg-muted'"
                aria-label="Copy task into another room"
              >
                <span
                  class="absolute top-1 h-5 w-5 rounded-full bg-white transition-transform"
                  [ngClass]="copyToOtherRoom() ? 'translate-x-6' : 'translate-x-1'"
                ></span>
              </button>
            </div>

            @if (copyToOtherRoom() && availableCopyRooms().length > 0) {
              <div class="mt-4 flex gap-2 overflow-x-auto pb-2">
                @for (room of availableCopyRooms(); track room.id) {
                  <button
                    type="button"
                    (click)="toggleCopyRoom(room.id)"
                    class="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                    [ngClass]="copyRoomIds().includes(room.id) ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground'"
                  >
                    {{ room.icon }} {{ room.name }}
                  </button>
                }
              </div>
            }
          </div>

          <button
            type="button"
            (click)="submit()"
            [disabled]="!canSubmit()"
            class="w-full py-4 rounded-2xl font-medium text-lg transition-colors"
            [ngClass]="canSubmit() ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-muted text-muted-foreground'"
          >
            Add Task
          </button>
        </div>
      </div>
    }
  `
})
export class QuickAddModalComponent {
  readonly state = inject(AppStateService);

  readonly title = signal('');
  readonly taskType = signal<TaskType>('one-time');
  readonly roomId = signal<string | null>(null);
  readonly copyToOtherRoom = signal(false);
  readonly copyRoomIds = signal<string[]>([]);

  readonly rooms = computed(() => this.state.rooms().filter((room) => room.id !== 'general'));
  readonly availableCopyRooms = computed(() =>
    this.state.rooms().filter(
      (room) => room.id !== this.roomId() && room.id !== 'general'
    )
  );
  readonly canSubmit = computed(
    () =>
      this.title().trim().length > 0 &&
      (!this.copyToOtherRoom() || this.copyRoomIds().length > 0)
  );

  readonly taskTypeOptions = [
    { type: 'one-time' as const, label: 'Once' },
    { type: 'daily' as const, label: 'Daily' },
    { type: 'weekly' as const, label: 'Weekly' }
  ];

  private readonly resetOnOpen = effect(
    () => {
      if (!this.state.showQuickAdd()) {
        return;
      }

      this.resetForm();
    },
    { allowSignalWrites: true }
  );

  toggleCopyMode(): void {
    const nextValue = !this.copyToOtherRoom();
    this.copyToOtherRoom.set(nextValue);

    if (!nextValue) {
      this.copyRoomIds.set([]);
    }
  }

  toggleCopyRoom(roomId: string): void {
    this.copyRoomIds.update((current) =>
      current.includes(roomId)
        ? current.filter((id) => id !== roomId)
        : [...current, roomId]
    );
  }

  close(): void {
    this.state.closeQuickAdd();
    this.resetForm();
  }

  submit(): void {
    if (!this.canSubmit()) {
      return;
    }

    const baseTask = {
      title: this.title().trim(),
      roomId: this.roomId(),
      type: this.taskType(),
      assigneeId: null,
      completed: false,
      dueDate: this.taskType() === 'one-time' ? null : new Date().toISOString().split('T')[0]
    };

    this.state.addTask(baseTask);

    if (this.copyToOtherRoom()) {
      for (const copyRoomId of this.copyRoomIds()) {
        if (copyRoomId === this.roomId()) {
          continue;
        }

        this.state.addTask({
          ...baseTask,
          roomId: copyRoomId
        });
      }
    }

    this.state.closeQuickAdd();
    this.resetForm();
  }

  private resetForm(): void {
    this.title.set('');
    this.taskType.set('one-time');
    this.roomId.set(this.state.quickAddRoomId());
    this.copyToOtherRoom.set(false);
    this.copyRoomIds.set([]);
  }
}
