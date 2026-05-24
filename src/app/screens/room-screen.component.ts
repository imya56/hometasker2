import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { LucideArrowLeft, LucidePlus } from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { TaskItemComponent } from '../shared/task-item.component';

@Component({
  selector: 'app-room-screen',
  imports: [LucideArrowLeft, LucidePlus, TaskItemComponent],
  template: `
    @if (room(); as room) {
      <div class="screen-page flex flex-col min-h-screen bg-background safe-area-top safe-area-bottom">
        <header class="px-6 pt-6 pb-4">
          <div class="flex items-center gap-4 animate-fade-up">
            <button
              type="button"
              (click)="goBack()"
              class="w-10 h-10 rounded-full bg-card flex items-center justify-center"
              aria-label="Go back"
            >
              <svg lucideArrowLeft class="w-5 h-5 text-foreground" aria-hidden="true"></svg>
            </button>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-2xl">{{ room.icon }}</span>
                <h1 class="text-xl font-semibold text-foreground">{{ room.name }}</h1>
              </div>
              <p class="text-sm text-muted-foreground mt-0.5">
                {{ pendingTasks().length }} pending, {{ completedTasks().length }} done
              </p>
            </div>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto px-6 pb-32">
          @if (pendingTasks().length > 0) {
            <section class="mb-6 animate-fade-up [animation-delay:100ms]">
              <h2 class="text-sm font-medium text-muted-foreground mb-3">To Do</h2>
              <div class="space-y-2">
                @for (task of pendingTasks(); track task.id; let index = $index) {
                  <app-task-item [task]="task" [index]="index" />
                }
              </div>
            </section>
          }

          @if (completedTasks().length > 0) {
            <section class="opacity-60 animate-fade-up [animation-delay:150ms]">
              <h2 class="text-sm font-medium text-muted-foreground mb-3">Completed</h2>
              <div class="space-y-2">
                @for (task of completedTasks(); track task.id; let index = $index) {
                  <app-task-item [task]="task" [index]="index" />
                }
              </div>
            </section>
          }

          @if (roomTasks().length === 0) {
            <div class="py-16 text-center animate-fade-up">
              <span class="text-5xl mb-4 block">{{ room.icon }}</span>
              <p class="text-muted-foreground">No tasks in {{ room.name }}</p>
              <button
                type="button"
                (click)="state.openQuickAdd(room.id)"
                class="mt-4 text-primary font-medium text-sm"
              >
                Add a task
              </button>
            </div>
          }
        </div>

        <button
          type="button"
          (click)="state.openQuickAdd(room.id)"
          class="fixed bottom-8 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl shadow-primary/30 flex items-center justify-center z-40 animate-scale-in [animation-delay:200ms]"
          aria-label="Add new task"
        >
          <svg lucidePlus class="w-6 h-6" aria-hidden="true"></svg>
        </button>
      </div>
    }
  `
})
export class RoomScreenComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly state = inject(AppStateService);

  private readonly roomId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('roomId'))),
    { initialValue: null }
  );

  protected readonly room = computed(() => this.state.findRoom(this.roomId()));
  protected readonly roomTasks = computed(() =>
    this.state.tasks().filter((task) => task.roomId === this.room()?.id)
  );
  protected readonly pendingTasks = computed(() =>
    this.roomTasks().filter((task) => !task.completed)
  );
  protected readonly completedTasks = computed(() =>
    this.roomTasks().filter((task) => task.completed)
  );

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
