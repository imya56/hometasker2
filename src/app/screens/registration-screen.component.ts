import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideApple,
  LucideArrowRight,
  LucideAtSign,
  LucideMail
} from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import { AuthProvider } from '../core/models';

@Component({
  selector: 'app-registration-screen',
  imports: [
    FormsModule,
    LucideApple,
    LucideArrowRight,
    LucideAtSign,
    LucideMail
  ],
  template: `
    <div class="screen-page flex min-h-screen flex-col bg-background safe-area-top safe-area-bottom">
      <header class="px-6 pt-8">
        <div class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <svg lucideMail class="h-6 w-6" aria-hidden="true"></svg>
        </div>
      </header>

      <main class="flex flex-1 flex-col justify-center px-6 pb-8">
        <section class="animate-fade-up">
          <p class="mb-3 text-sm font-medium text-primary">Tidy</p>
          <h1 class="text-3xl font-semibold leading-tight text-foreground">
            Создайте аккаунт
          </h1>
          <p class="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
            Войдите через Gmail, Apple или используйте свой email.
          </p>
        </section>

        <section class="mt-9 space-y-3 animate-fade-up [animation-delay:80ms]">
          <button
            type="button"
            (click)="continueWithProvider('gmail')"
            class="flex w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 text-base font-medium text-foreground shadow-sm active:scale-[0.98]"
          >
            <span class="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-semibold text-foreground shadow-sm">
              G
            </span>
            Продолжить с Gmail
          </button>

          <button
            type="button"
            (click)="continueWithProvider('apple')"
            class="flex w-full items-center justify-center gap-3 rounded-2xl bg-foreground px-4 py-4 text-base font-medium text-background shadow-sm active:scale-[0.98]"
          >
            <svg lucideApple class="h-5 w-5" aria-hidden="true"></svg>
            Продолжить с Apple
          </button>
        </section>

        <div class="my-7 flex items-center gap-3 animate-fade-up [animation-delay:120ms]">
          <div class="h-px flex-1 bg-border"></div>
          <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            или
          </span>
          <div class="h-px flex-1 bg-border"></div>
        </div>

        <form class="animate-fade-up [animation-delay:160ms]" (ngSubmit)="continueWithEmail()">
          <label for="email" class="text-sm font-medium text-foreground">
            Ваш email
          </label>
          <div class="mt-2 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <svg lucideAtSign class="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>
            <input
              id="email"
              name="email"
              type="email"
              autocomplete="email"
              inputmode="email"
              [ngModel]="email()"
              (ngModelChange)="email.set($event)"
              placeholder="name@example.com"
              class="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <button
            type="submit"
            [disabled]="!canContinueWithEmail()"
            class="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none active:scale-[0.98]"
          >
            Продолжить
            <svg lucideArrowRight class="h-5 w-5" aria-hidden="true"></svg>
          </button>
        </form>
      </main>
    </div>
  `
})
export class RegistrationScreenComponent {
  private readonly router = inject(Router);
  private readonly state = inject(AppStateService);

  protected readonly email = signal('');

  protected canContinueWithEmail(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email().trim());
  }

  protected continueWithProvider(provider: Exclude<AuthProvider, 'email'>): void {
    this.state.register(provider);
    this.router.navigate(['/profile']);
  }

  protected continueWithEmail(): void {
    if (!this.canContinueWithEmail()) {
      return;
    }

    this.state.register('email', this.email().trim());
    this.router.navigate(['/profile']);
  }
}
