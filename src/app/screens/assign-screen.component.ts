import { Component, computed, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LucideArrowLeft, LucideCheck, LucideUserMinus } from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';

@Component({
  selector: 'app-assign-screen',
  imports: [NgClass, LucideArrowLeft, LucideCheck, LucideUserMinus],
  template: `
    @if (task(); as task) {
      <div class="screen-page flex flex-col min-h-screen bg-background safe-area-top safe-area-bottom">
        <header class="px-6 pt-6 pb-4">
          <div class="flex items-center gap-4 animate-fade-up">
            <button
              type="button"
              (click)="goBack(task.id)"
              class="w-10 h-10 rounded-full bg-card flex items-center justify-center"
              aria-label="Go back"
            >
              <svg lucideArrowLeft class="w-5 h-5 text-foreground" aria-hidden="true"></svg>
            </button>
            <div>
              <h1 class="text-xl font-semibold text-foreground">Assign Task</h1>
              <p class="text-sm text-muted-foreground truncate max-w-[200px]">
                {{ task.title }}
              </p>
            </div>
          </div>
        </header>

        <div class="flex-1 px-6 pb-8">
          <div class="space-y-3 animate-fade-up">
            <button
              type="button"
              (click)="select(task.id, null)"
              class="w-full flex items-center gap-4 p-4 rounded-2xl text-left animate-list-in [animation-delay:50ms]"
              [ngClass]="task.assigneeId === null ? 'bg-primary/10 border-2 border-primary' : 'bg-card'"
            >
              <div class="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <svg lucideUserMinus class="w-5 h-5 text-muted-foreground" aria-hidden="true"></svg>
              </div>
              <div class="flex-1">
                <p class="font-medium text-foreground">Unassigned</p>
                <p class="text-sm text-muted-foreground">Anyone can pick this up</p>
              </div>
              @if (task.assigneeId === null) {
                <div class="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <svg lucideCheck class="w-4 h-4 text-primary-foreground" aria-hidden="true"></svg>
                </div>
              }
            </button>

            @for (participant of participants(); track participant.id; let index = $index) {
              <button
                type="button"
                (click)="select(task.id, participant.id)"
                class="w-full flex items-center gap-4 p-4 rounded-2xl text-left animate-list-in"
                [style.animation-delay.ms]="100 + index * 50"
                [ngClass]="task.assigneeId === participant.id ? 'bg-primary/10 border-2 border-primary' : 'bg-card'"
              >
                <div
                  class="w-12 h-12 rounded-full flex items-center justify-center text-lg font-medium text-primary-foreground"
                  [ngClass]="participant.color"
                >
                  {{ participant.avatar }}
                </div>
                <div class="flex-1">
                  <p class="font-medium text-foreground">{{ participant.name }}</p>
                  <p class="text-sm text-muted-foreground">
                    {{ participant.id === 'you' ? "That's you!" : 'Household member' }}
                  </p>
                </div>
                @if (task.assigneeId === participant.id) {
                  <div class="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <svg lucideCheck class="w-4 h-4 text-primary-foreground" aria-hidden="true"></svg>
                  </div>
                }
              </button>
            }
          </div>

          <div class="mt-8 text-center animate-fade-up [animation-delay:300ms]">
            <p class="text-sm text-muted-foreground">Need to add someone?</p>
            <button type="button" class="text-sm text-primary font-medium mt-1">
              Invite a household member
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AssignScreenComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly state = inject(AppStateService);

  private readonly taskId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('taskId'))),
    { initialValue: null }
  );

  readonly task = computed(() => this.state.findTask(this.taskId()));
  readonly participants = this.state.participants;

  goBack(taskId: string): void {
    this.router.navigate(['/task', taskId]);
  }

  select(taskId: string, participantId: string | null): void {
    this.state.assignTask(taskId, participantId);
    this.router.navigate(['/task', taskId]);
  }
}
