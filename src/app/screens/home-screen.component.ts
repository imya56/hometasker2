import { Component, computed, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideCheck, LucideCircleAlert, LucidePlus, LucideX } from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { RoomCardComponent } from '../shared/room-card.component';
import { TaskItemComponent } from '../shared/task-item.component';
import { Task, createIsoDate } from '../core/models';

@Component({
  selector: 'app-home-screen',
  imports: [
    FormsModule,
    NgClass,
    LucideCheck,
    LucideCircleAlert,
    LucidePlus,
    LucideX,
    RoomCardComponent,
    TaskItemComponent
  ],
  template: `
    <div class="screen-page flex flex-col min-h-screen bg-background safe-area-top safe-area-bottom">
      <header class="px-6 pt-6 pb-4">
        <div class="animate-fade-up">
          <p class="text-muted-foreground text-sm">{{ greeting() }}</p>
          <h1 class="text-2xl font-semibold text-foreground mt-1">Your Tasks</h1>
          <div class="mt-4 inline-flex rounded-2xl bg-card p-1">
            <button
              type="button"
              (click)="taskScope.set('mine')"
              class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
              [ngClass]="taskScope() === 'mine' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'"
            >
              Only my tasks
            </button>
            <button
              type="button"
              (click)="taskScope.set('all')"
              class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
              [ngClass]="taskScope() === 'all' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'"
            >
              All tasks
            </button>
          </div>
        </div>
      </header>

      <div class="flex-1 overflow-y-auto px-6 pb-32">
        @if (generalTasks().length > 0) {
          <section class="mb-6 animate-fade-up [animation-delay:80ms]">
            <h2 class="text-sm font-medium text-muted-foreground mb-3">
              General ({{ generalTasks().length }})
            </h2>
            <div class="space-y-2">
              @for (task of generalTasks(); track task.id; let index = $index) {
                <app-task-item
                  [task]="task"
                  [index]="index"
                  [isOverdue]="isOverdueTask(task)"
                />
              }
            </div>
          </section>
        }

        @if (overdueTasks().length > 0) {
          <section class="mb-6 animate-fade-up [animation-delay:100ms]">
            <div class="flex items-center gap-2 mb-3">
              <svg lucideCircleAlert class="w-4 h-4 text-destructive" aria-hidden="true"></svg>
              <h2 class="text-sm font-medium text-destructive">
                Overdue ({{ overdueTasks().length }})
              </h2>
            </div>
            <div class="space-y-2">
              @for (task of overdueTasks(); track task.id; let index = $index) {
                <app-task-item [task]="task" [index]="index" [isOverdue]="true" />
              }
            </div>
          </section>
        }

        <section class="mb-6 animate-fade-up [animation-delay:150ms]">
          <h2 class="text-sm font-medium text-muted-foreground mb-3">
            Today ({{ todayTasks().length }})
          </h2>
          @if (todayTasks().length > 0) {
            <div class="space-y-2">
              @for (task of todayTasks(); track task.id; let index = $index) {
                <app-task-item [task]="task" [index]="index" />
              }
            </div>
          } @else {
            <div class="py-8 text-center">
              <p class="text-muted-foreground text-sm">All done for today!</p>
            </div>
          }
        </section>

        @if (completedToday().length > 0) {
          <section class="mb-6 opacity-60 animate-fade-up [animation-delay:200ms]">
            <h2 class="text-sm font-medium text-muted-foreground mb-3">
              Completed ({{ completedToday().length }})
            </h2>
            <div class="space-y-2">
              @for (task of completedToday(); track task.id; let index = $index) {
                <app-task-item [task]="task" [index]="index" />
              }
            </div>
          </section>
        }

        <section class="animate-fade-up [animation-delay:250ms]">
          <div class="mb-3 flex items-center justify-between gap-3">
            <h2 class="text-sm font-medium text-muted-foreground">Rooms</h2>
            <button
              type="button"
              (click)="openRoomCreator()"
              class="flex items-center gap-1 text-sm font-medium text-primary"
            >
              <svg lucidePlus class="h-4 w-4" aria-hidden="true"></svg>
              Добавить комнату
            </button>
          </div>
          <div class="grid grid-cols-2 gap-[10px]">
            @for (room of rooms(); track room.id; let index = $index) {
              <app-room-card
                [room]="room"
                [taskCount]="pendingRoomTaskCount(room.id)"
                [index]="index"
              />
            }
          </div>
        </section>
      </div>

      <button
        type="button"
        (click)="state.openQuickAdd()"
        class="fixed bottom-8 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl shadow-primary/30 flex items-center justify-center z-40 animate-scale-in [animation-delay:300ms]"
        aria-label="Add new task"
      >
        <svg lucidePlus class="w-6 h-6" aria-hidden="true"></svg>
      </button>

      @if (showRoomCreator()) {
        <div
          class="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm animate-fade-in"
          (click)="closeRoomCreator()"
        ></div>

        <div class="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md safe-area-bottom">
          <form
            class="rounded-t-3xl bg-card p-6 shadow-xl animate-slide-up"
            (ngSubmit)="saveRoom()"
          >
            <div class="mb-5 flex items-center justify-between">
              <h2 class="text-lg font-semibold text-foreground">Новая комната</h2>
              <button
                type="button"
                (click)="closeRoomCreator()"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-muted"
                aria-label="Закрыть"
              >
                <svg lucideX class="h-4 w-4 text-muted-foreground" aria-hidden="true"></svg>
              </button>
            </div>

            <label for="homeRoomName" class="text-sm font-medium text-foreground">
              Название
            </label>
            <input
              id="homeRoomName"
              name="homeRoomName"
              type="text"
              autocomplete="off"
              [ngModel]="roomName()"
              (ngModelChange)="roomName.set($event)"
              placeholder="Например, Кабинет"
              class="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />

            <div class="mt-5">
              <p class="text-sm font-medium text-foreground">Иконка</p>
              <div class="mt-3 grid grid-cols-6 gap-2">
                @for (icon of iconOptions; track icon) {
                  <button
                    type="button"
                    (click)="roomIcon.set(icon)"
                    class="flex aspect-square items-center justify-center rounded-2xl border text-2xl transition active:scale-95"
                    [ngClass]="
                      roomIcon() === icon
                        ? 'border-primary bg-primary/10'
                        : 'border-border bg-background'
                    "
                    [attr.aria-label]="'Выбрать иконку ' + icon"
                  >
                    {{ icon }}
                  </button>
                }
              </div>
            </div>

            <div class="mt-5">
              <p class="text-sm font-medium text-foreground">Цвет квадратика</p>
              <div class="mt-3 grid grid-cols-4 gap-2">
                @for (color of colorOptions; track color.value) {
                  <button
                    type="button"
                    (click)="setPresetColor(color.value)"
                    class="flex h-12 items-center justify-center rounded-2xl border transition active:scale-95"
                    [ngClass]="[
                      color.value,
                      roomColor() === color.value ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                    ]"
                    [attr.aria-label]="'Выбрать цвет ' + color.label"
                  >
                    @if (roomColor() === color.value) {
                      <svg lucideCheck class="h-5 w-5 text-foreground" aria-hidden="true"></svg>
                    }
                  </button>
                }
              </div>

              <label
                for="homeCustomRoomColor"
                class="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-background p-3"
                [ngClass]="roomColor() === customColor() ? 'ring-2 ring-primary/20' : ''"
              >
                <span
                  class="h-10 w-10 shrink-0 rounded-xl border border-border"
                  [style.background-color]="customColor()"
                ></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-medium text-foreground">Свой цвет</span>
                  <span class="block font-mono text-xs uppercase text-muted-foreground">
                    {{ customColor() }}
                  </span>
                </span>
                <input
                  id="homeCustomRoomColor"
                  name="homeCustomRoomColor"
                  type="color"
                  [ngModel]="customColor()"
                  (ngModelChange)="setCustomColor($event)"
                  class="h-10 w-12 cursor-pointer rounded-xl border-0 bg-transparent p-0"
                  aria-label="Выбрать кастомный цвет комнаты"
                />
              </label>
            </div>

            <button
              type="submit"
              [disabled]="!canSaveRoom()"
              class="mt-6 w-full rounded-2xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none active:scale-[0.98]"
            >
              Сохранить
            </button>
          </form>
        </div>
      }
    </div>
  `
})
export class HomeScreenComponent {
  readonly state = inject(AppStateService);
  readonly taskScope = signal<'mine' | 'all'>('mine');
  protected readonly showRoomCreator = signal(false);
  protected readonly roomName = signal('');
  protected readonly roomIcon = signal('🏠');
  protected readonly roomColor = signal('bg-gray-100');
  protected readonly customColor = signal('#f4d7c5');

  private readonly today = createIsoDate();

  protected readonly iconOptions = [
    '🍳',
    '🚿',
    '🛏️',
    '🛋️',
    '🏠',
    '🧺',
    '🧹',
    '🪴',
    '🖥️',
    '👶',
    '🚪',
    '✨'
  ];

  protected readonly colorOptions = [
    { label: 'Amber', value: 'bg-amber-100' },
    { label: 'Blue', value: 'bg-blue-100' },
    { label: 'Purple', value: 'bg-purple-100' },
    { label: 'Green', value: 'bg-green-100' },
    { label: 'Rose', value: 'bg-rose-100' },
    { label: 'Cyan', value: 'bg-cyan-100' },
    { label: 'Lime', value: 'bg-lime-100' },
    { label: 'Gray', value: 'bg-gray-100' }
  ];

  protected readonly visibleTasks = computed(() =>
    this.state
      .tasks()
      .filter((task) => this.taskScope() === 'all' || task.assigneeId === 'you')
  );
  protected readonly generalTasks = computed(() =>
    this.visibleTasks().filter((task) => this.isGeneralTask(task))
  );
  protected readonly todayTasks = computed(() =>
    this.visibleTasks().filter(
      (task) => !this.isGeneralTask(task) && !task.completed && task.dueDate === this.today
    )
  );
  protected readonly overdueTasks = computed(() =>
    this.visibleTasks().filter(
      (task) => !this.isGeneralTask(task) && this.isOverdueTask(task)
    )
  );
  protected readonly completedToday = computed(() =>
    this.visibleTasks().filter(
      (task) => !this.isGeneralTask(task) && task.completed && task.dueDate === this.today
    )
  );
  protected readonly rooms = computed(() =>
    this.state.rooms().filter((room) => room.id !== 'general')
  );

  greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  }

  pendingRoomTaskCount(roomId: string): number {
    return this.visibleTasks().filter((task) => task.roomId === roomId && !task.completed).length;
  }

  protected isGeneralTask(task: Task): boolean {
    return task.roomId === 'general' || task.roomId === null;
  }

  protected isOverdueTask(task: Task): boolean {
    return !task.completed && !!task.dueDate && task.dueDate < this.today;
  }

  protected openRoomCreator(): void {
    this.roomName.set('');
    this.roomIcon.set('🏠');
    this.roomColor.set('bg-gray-100');
    this.customColor.set('#f4d7c5');
    this.showRoomCreator.set(true);
  }

  protected closeRoomCreator(): void {
    this.showRoomCreator.set(false);
  }

  protected setPresetColor(color: string): void {
    this.roomColor.set(color);
  }

  protected setCustomColor(color: string): void {
    this.customColor.set(color);
    this.roomColor.set(color);
  }

  protected canSaveRoom(): boolean {
    return this.roomName().trim().length >= 2;
  }

  protected saveRoom(): void {
    if (!this.canSaveRoom()) {
      return;
    }

    this.state.addRoom({
      name: this.roomName().trim(),
      icon: this.roomIcon(),
      color: this.roomColor()
    });
    this.closeRoomCreator();
  }
}
