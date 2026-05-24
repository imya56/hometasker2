import { NgClass } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideArrowRight, LucideUserRound } from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';

@Component({
  selector: 'app-profile-setup-screen',
  imports: [FormsModule, NgClass, LucideArrowRight, LucideUserRound],
  template: `
    <div class="screen-page flex min-h-screen flex-col bg-background safe-area-top safe-area-bottom">
      <header class="px-6 pt-8">
        <div class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <svg lucideUserRound class="h-6 w-6" aria-hidden="true"></svg>
        </div>
      </header>

      <main class="flex flex-1 flex-col px-6 pb-8 pt-10">
        <section class="animate-fade-up">
          <p class="mb-3 text-sm font-medium text-primary">Профиль</p>
          <h1 class="text-3xl font-semibold leading-tight text-foreground">
            Как вас показать дома?
          </h1>
          <p class="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
            Выберите аватарку и имя. Это будет видно участникам квартиры.
          </p>
        </section>

        <section class="mt-8 animate-fade-up [animation-delay:80ms]">
          <p class="text-sm font-medium text-foreground">Аватарка</p>
          <div class="mt-3 grid grid-cols-4 gap-3">
            @for (avatar of avatars; track avatar) {
              <button
                type="button"
                (click)="selectedAvatar.set(avatar)"
                class="flex aspect-square items-center justify-center rounded-2xl border text-3xl transition active:scale-95"
                [ngClass]="
                  selectedAvatar() === avatar
                    ? 'border-primary bg-primary/10 shadow-sm shadow-primary/10'
                    : 'border-border bg-card'
                "
                [attr.aria-label]="'Выбрать аватар ' + avatar"
              >
                {{ avatar }}
              </button>
            }
          </div>
        </section>

        <form class="mt-8 animate-fade-up [animation-delay:140ms]" (ngSubmit)="continue()">
          <label for="name" class="text-sm font-medium text-foreground">
            Имя
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autocomplete="given-name"
            [ngModel]="name()"
            (ngModelChange)="name.set($event)"
            placeholder="Например, Маша"
            class="mt-2 w-full rounded-2xl border border-border bg-card px-4 py-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />

          <button
            type="submit"
            [disabled]="!canContinue()"
            class="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none active:scale-[0.98]"
          >
            Открыть задачи
            <svg lucideArrowRight class="h-5 w-5" aria-hidden="true"></svg>
          </button>
        </form>
      </main>
    </div>
  `
})
export class ProfileSetupScreenComponent {
  private readonly router = inject(Router);
  private readonly state = inject(AppStateService);

  protected readonly avatars = ['🙂', '😄', '😌', '🤓', '🌿', '☕', '🏡', '✨'];
  protected readonly selectedAvatar = signal(this.avatars[0]);
  protected readonly name = signal('');

  protected canContinue(): boolean {
    return this.name().trim().length >= 2;
  }

  protected continue(): void {
    if (!this.canContinue()) {
      return;
    }

    this.state.completeProfile({
      name: this.name().trim(),
      avatar: this.selectedAvatar()
    });
    this.router.navigate(['/tasks']);
  }
}
