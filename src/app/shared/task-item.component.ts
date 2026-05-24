import { Component, computed, inject, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { LucideCheck } from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { Task } from '../core/models';

@Component({
  selector: 'app-task-item',
  imports: [NgClass, LucideCheck],
  template: `
    <div class="group animate-list-in" [style.animation-delay.ms]="index() * 50">
      <div
        (click)="openDetails()"
        class="flex items-center gap-4 p-4 bg-card rounded-2xl border active:scale-[0.98] transition-transform cursor-pointer"
        [ngClass]="isOverdue() ? 'border-destructive/30' : 'border-transparent'"
      >
        <button
          type="button"
          (click)="toggleCompleted($event)"
          class="w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-200"
          [ngClass]="checkboxClasses()"
          [attr.aria-label]="task().completed ? 'Mark as incomplete' : 'Mark as complete'"
        >
          @if (task().completed) {
            <svg lucideCheck class="w-4 h-4 text-primary-foreground" aria-hidden="true"></svg>
          }
        </button>

        <div class="flex-1 min-w-0">
          <p
            class="font-medium text-foreground"
            [ngClass]="task().completed ? 'line-through opacity-50' : ''"
          >
            {{ task().title }}
          </p>
          <div class="flex items-center gap-2 mt-1">
            @if (room(); as room) {
              <span class="text-xs text-muted-foreground">
                {{ room.icon }} {{ room.name }}
              </span>
            }
            <span class="text-xs px-2 py-0.5 rounded-full" [ngClass]="typeClasses()">
              {{ typeLabel[task().type] }}
            </span>
          </div>
        </div>

        @if (assignee(); as assignee) {
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-primary-foreground flex-shrink-0"
            [ngClass]="assignee.color"
          >
            {{ assignee.avatar }}
          </div>
        }
      </div>
    </div>
  `
})
export class TaskItemComponent {
  private readonly router = inject(Router);
  private readonly state = inject(AppStateService);

  readonly task = input.required<Task>();
  readonly index = input(0);
  readonly isOverdue = input(false);

  readonly room = computed(() => this.state.findRoom(this.task().roomId));
  readonly assignee = computed(() => this.state.findParticipant(this.task().assigneeId));

  protected readonly typeLabel = {
    daily: 'Daily',
    weekly: 'Weekly',
    'one-time': 'Once'
  } as const;

  checkboxClasses(): string {
    const task = this.task();
    if (task.completed) {
      return 'bg-primary border-primary';
    }

    return this.isOverdue() ? 'border-destructive/50' : 'border-muted-foreground/30';
  }

  typeClasses(): string {
    switch (this.task().type) {
      case 'daily':
        return 'bg-primary/10 text-primary';
      case 'weekly':
        return 'bg-accent/50 text-accent-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  }

  openDetails(): void {
    this.router.navigate(['/task', this.task().id]);
  }

  toggleCompleted(event: Event): void {
    event.stopPropagation();
    this.state.toggleTask(this.task().id);
  }
}
