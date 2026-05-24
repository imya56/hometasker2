import { Component, computed, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { AppStateService } from '../core/app-state.service';
import { AppIconComponent } from '../shared/app-icon.component';

@Component({
  selector: 'app-onboarding-screen',
  imports: [NgClass, AppIconComponent],
  template: `
    <div class="screen-page flex flex-col min-h-screen bg-background safe-area-top safe-area-bottom">
      <div class="flex justify-center gap-2 pt-8 pb-4">
        @for (step of steps; track step.title; let index = $index) {
          <div
            class="h-1.5 rounded-full transition-all duration-300"
            [ngClass]="
              index === onboardingStep()
                ? 'w-8 bg-primary'
                : index < onboardingStep()
                  ? 'w-1.5 bg-primary/60'
                  : 'w-1.5 bg-muted'
            "
          ></div>
        }
      </div>

      <div class="flex-1 flex flex-col items-center justify-center px-8">
        <div class="flex flex-col items-center text-center animate-fade-up">
          <div
            class="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 animate-scale-in"
          >
            <app-icon [name]="step().icon" classes="w-12 h-12 text-primary" />
          </div>

          <h1 class="text-3xl font-semibold text-foreground mb-2 text-balance">
            {{ step().title }}
          </h1>
          <p class="text-lg text-primary font-medium mb-4">
            {{ step().subtitle }}
          </p>
          <p class="text-muted-foreground text-base leading-relaxed max-w-xs text-pretty">
            {{ step().description }}
          </p>
        </div>
      </div>

      <div class="px-6 pb-8">
        <button
          type="button"
          (click)="continue()"
          class="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium text-lg shadow-lg shadow-primary/20 active:shadow-md transition-shadow active:scale-[0.98]"
        >
          {{ isLastStep() ? 'Get Started' : 'Continue' }}
        </button>

        @if (!isLastStep()) {
          <button
            type="button"
            (click)="skip()"
            class="w-full py-3 mt-2 text-muted-foreground text-sm"
          >
            Skip
          </button>
        }
      </div>
    </div>
  `
})
export class OnboardingScreenComponent {
  private readonly router = inject(Router);
  private readonly state = inject(AppStateService);

  protected readonly steps = [
    {
      icon: 'home' as const,
      title: 'Welcome to Tidy',
      subtitle: 'Simple task management for your home',
      description:
        'Keep your household running smoothly with your partner, roommates, or family.'
    },
    {
      icon: 'sparkles' as const,
      title: 'Organize by Room',
      subtitle: 'Kitchen, bathroom, bedroom...',
      description:
        "Create tasks for specific rooms or keep them general. It's up to you."
    },
    {
      icon: 'users' as const,
      title: 'Share the Load',
      subtitle: 'Assign tasks effortlessly',
      description:
        'Quickly assign tasks to anyone in your household with just a tap.'
    },
    {
      icon: 'check' as const,
      title: 'Stay on Track',
      subtitle: 'Daily, weekly, or one-time',
      description:
        'Never forget what needs to be done. Tidy keeps everything visible.'
    }
  ];

  protected readonly onboardingStep = this.state.onboardingStep;
  protected readonly step = computed(() => this.steps[this.onboardingStep()]);
  protected readonly isLastStep = computed(
    () => this.onboardingStep() === this.steps.length - 1
  );

  continue(): void {
    if (this.isLastStep()) {
      this.skip();
      return;
    }

    this.state.nextOnboardingStep();
  }

  skip(): void {
    this.router.navigate(['/home']);
  }
}
