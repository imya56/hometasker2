import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideArrowRight,
  LucideDoorOpen,
  LucideHousePlus,
  LucideListTodo,
  LucideX
} from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';

@Component({
  selector: 'app-empty-tasks-screen',
  imports: [
    FormsModule,
    LucideArrowRight,
    LucideDoorOpen,
    LucideHousePlus,
    LucideListTodo,
    LucideX
  ],
  template: `
    <div class="screen-page flex min-h-screen flex-col bg-background safe-area-top safe-area-bottom">
      <header class="px-6 pt-6 pb-4">
        <div class="flex items-center justify-between animate-fade-up">
          <div>
            <p class="text-sm text-muted-foreground">Добро пожаловать</p>
            <h1 class="mt-1 text-2xl font-semibold text-foreground">
              {{ profileName() }}
            </h1>
          </div>
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-2xl shadow-sm">
            {{ profileAvatar() }}
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto px-6 pb-8">
        <section class="rounded-3xl border border-border bg-card px-5 py-7 text-center animate-fade-up [animation-delay:80ms]">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <svg lucideListTodo class="h-7 w-7" aria-hidden="true"></svg>
          </div>
          <h2 class="mt-5 text-xl font-semibold text-foreground">
            Список задач пуст
          </h2>
          <p class="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Подключитесь к квартире или создайте новую, чтобы начать вести общие задачи.
          </p>
          <div class="mt-5 inline-flex items-center rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
            0 задач
          </div>
        </section>

        <section class="mt-6 animate-fade-up [animation-delay:140ms]">
          <h2 class="text-sm font-medium text-muted-foreground">
            Квартира
          </h2>

          <div class="mt-3 space-y-3">
            <button
              type="button"
              (click)="createApartment()"
              class="flex w-full items-center gap-3 rounded-3xl border border-border bg-card p-4 text-left active:scale-[0.99]"
            >
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <svg lucideHousePlus class="h-5 w-5" aria-hidden="true"></svg>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-medium text-foreground">Создать квартиру</span>
                <span class="mt-1 block text-sm leading-relaxed text-muted-foreground">
                  Настройте комнаты, цвета и иконки перед запуском.
                </span>
              </span>
              <svg lucideArrowRight class="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>
            </button>

            <button
              type="button"
              (click)="openJoinModal()"
              class="flex w-full items-center gap-3 rounded-3xl border border-border bg-card p-4 text-left active:scale-[0.99]"
            >
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <svg lucideDoorOpen class="h-5 w-5" aria-hidden="true"></svg>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-medium text-foreground">Войти по коду</span>
                <span class="mt-1 block text-sm leading-relaxed text-muted-foreground">
                  Введите код приглашения от участника квартиры.
                </span>
              </span>
              <svg lucideArrowRight class="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true"></svg>
            </button>
          </div>
        </section>
      </main>

      @if (showJoinModal()) {
        <div
          class="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm animate-fade-in"
          (click)="closeJoinModal()"
        ></div>

        <div class="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md safe-area-bottom">
          <form
            class="rounded-t-3xl bg-card p-6 shadow-xl animate-slide-up"
            (ngSubmit)="joinApartment()"
          >
            <div class="mb-5 flex items-center justify-between">
              <div>
                <p class="text-sm text-muted-foreground">Подключение</p>
                <h2 class="mt-1 text-lg font-semibold text-foreground">Код квартиры</h2>
              </div>
              <button
                type="button"
                (click)="closeJoinModal()"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-muted"
                aria-label="Закрыть"
              >
                <svg lucideX class="h-4 w-4 text-muted-foreground" aria-hidden="true"></svg>
              </button>
            </div>

            <label for="inviteCode" class="text-sm font-medium text-foreground">
              Код приглашения
            </label>
            <input
              id="inviteCode"
              name="inviteCode"
              type="text"
              inputmode="text"
              autocomplete="off"
              [ngModel]="inviteCode()"
              (ngModelChange)="setInviteCode($event)"
              placeholder="ABC123"
              class="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-4 text-center font-mono text-xl font-semibold uppercase tracking-[0.2em] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />

            @if (joinError()) {
              <p class="mt-3 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {{ joinError() }}
              </p>
            }

            <button
              type="submit"
              [disabled]="!canJoin() || isJoining()"
              class="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none active:scale-[0.98]"
            >
              {{ isJoining() ? 'Проверяем код' : 'Подключиться' }}
              <svg lucideArrowRight class="h-5 w-5" aria-hidden="true"></svg>
            </button>
          </form>
        </div>
      }
    </div>
  `
})
export class EmptyTasksScreenComponent {
  private readonly router = inject(Router);
  protected readonly state = inject(AppStateService);

  protected readonly inviteCode = signal('');
  protected readonly showJoinModal = signal(false);
  protected readonly isJoining = signal(false);
  protected readonly joinError = signal('');
  protected readonly profileName = computed(
    () => this.state.userProfile()?.name ?? 'Новый пользователь'
  );
  protected readonly profileAvatar = computed(() => this.state.userProfile()?.avatar ?? '🙂');

  protected openJoinModal(): void {
    this.inviteCode.set('');
    this.joinError.set('');
    this.showJoinModal.set(true);
  }

  protected closeJoinModal(): void {
    if (this.isJoining()) {
      return;
    }

    this.showJoinModal.set(false);
  }

  protected setInviteCode(value: string): void {
    this.inviteCode.set(value.trim().toUpperCase());
    this.joinError.set('');
  }

  protected canJoin(): boolean {
    return this.inviteCode().trim().length >= 4;
  }

  protected async joinApartment(): Promise<void> {
    if (!this.canJoin() || this.isJoining()) {
      return;
    }

    this.isJoining.set(true);
    const isConnected = await this.state.connectApartmentByCode(this.inviteCode());
    this.isJoining.set(false);

    if (!isConnected) {
      this.joinError.set('Код не найден. Проверьте ввод и попробуйте снова.');
      return;
    }

    this.showJoinModal.set(false);
    this.router.navigate(['/home']);
  }

  protected createApartment(): void {
    this.state.startApartmentCreation();
    this.router.navigate(['/apartment']);
  }
}
