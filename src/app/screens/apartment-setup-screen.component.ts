import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideArrowLeft,
  LucideCheck,
  LucideCopy,
  LucidePencil,
  LucidePlus,
  LucideTrash2,
  LucideX
} from '@lucide/angular';
import { AppStateService } from '../core/app-state.service';
import {
  Room,
  getRoomColorClass,
  getRoomColorStyle,
  shouldUseLightRoomText
} from '../core/models';

@Component({
  selector: 'app-apartment-setup-screen',
  imports: [
    FormsModule,
    NgClass,
    LucideArrowLeft,
    LucideCheck,
    LucideCopy,
    LucidePencil,
    LucidePlus,
    LucideTrash2,
    LucideX
  ],
  template: `
    <div class="screen-page flex min-h-screen flex-col bg-background safe-area-top safe-area-bottom">
      <header class="px-6 pt-6 pb-4">
        <div class="flex items-center gap-4 animate-fade-up">
          <button
            type="button"
            (click)="goBack()"
            class="flex h-10 w-10 items-center justify-center rounded-full bg-card"
            aria-label="Назад"
          >
            <svg lucideArrowLeft class="h-5 w-5 text-foreground" aria-hidden="true"></svg>
          </button>
          <div class="min-w-0 flex-1">
            <p class="text-sm text-muted-foreground">Новая квартира</p>
            <h1 class="mt-1 text-2xl font-semibold text-foreground">Настройте комнаты</h1>
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto px-6 pb-28">
        <section class="animate-fade-up [animation-delay:80ms]">
          <div class="rounded-3xl border border-border bg-card p-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-muted-foreground">Код квартиры</p>
                <p class="mt-1 font-mono text-2xl font-semibold tracking-wide text-foreground">
                  {{ apartmentCode() }}
                </p>
              </div>
              <button
                type="button"
                (click)="copyCode()"
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground active:scale-95"
                aria-label="Скопировать код квартиры"
              >
                @if (codeCopied()) {
                  <svg lucideCheck class="h-5 w-5" aria-hidden="true"></svg>
                } @else {
                  <svg lucideCopy class="h-5 w-5" aria-hidden="true"></svg>
                }
              </button>
            </div>
          </div>
        </section>

        <section class="mt-6 animate-fade-up [animation-delay:140ms]">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-sm font-medium text-muted-foreground">
              Комнаты ({{ rooms().length }})
            </h2>
            <button
              type="button"
              (click)="openCreateEditor()"
              class="flex items-center gap-1 text-sm font-medium text-primary"
            >
              <svg lucidePlus class="h-4 w-4" aria-hidden="true"></svg>
              Добавить
            </button>
          </div>

          <div class="grid grid-cols-2 gap-[10px]">
            @for (room of rooms(); track room.id; let index = $index) {
              <article
                class="animate-scale-in rounded-2xl p-3 transition-opacity"
                [ngClass]="[
                  roomColorClass(room.color),
                  isGeneralRoom(room) ? 'opacity-60' : ''
                ]"
                [style.background-color]="roomColorStyle(room.color)"
                [style.animation-delay.ms]="index * 50"
              >
                <div class="flex aspect-square flex-col items-center justify-center text-center">
                  <span class="mb-2 block text-3xl">{{ room.icon }}</span>
                  <p class="text-sm font-medium" [ngClass]="primaryTextClass(room.color)">
                    {{ room.name }}
                  </p>
                </div>
                @if (isGeneralRoom(room)) {
                  <p
                    class="mt-2 h-10 rounded-xl bg-card/60 px-3 py-3 text-center text-xs font-medium"
                    [ngClass]="secondaryTextClass(room.color)"
                  >
                    Системная
                  </p>
                } @else {
                  <div class="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      (click)="openEditEditor(room)"
                      class="flex h-10 items-center justify-center rounded-xl bg-card/80 text-foreground shadow-sm active:scale-95"
                      [attr.aria-label]="'Редактировать ' + room.name"
                    >
                      <svg lucidePencil class="h-4 w-4" aria-hidden="true"></svg>
                    </button>
                    <button
                      type="button"
                      (click)="deleteRoom(room.id)"
                      class="flex h-10 items-center justify-center rounded-xl bg-card/80 text-destructive shadow-sm active:scale-95"
                      [attr.aria-label]="'Удалить ' + room.name"
                    >
                      <svg lucideTrash2 class="h-4 w-4" aria-hidden="true"></svg>
                    </button>
                  </div>
                }
              </article>
            }
          </div>
        </section>
      </main>

      <div class="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md bg-background/95 px-6 pb-8 pt-3 safe-area-bottom">
        <button
          type="button"
          (click)="finish()"
          [disabled]="rooms().length === 0"
          class="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none active:scale-[0.98]"
        >
          <svg lucideCheck class="h-5 w-5" aria-hidden="true"></svg>
          Создать квартиру
        </button>
      </div>

      @if (showRoomEditor()) {
        <div
          class="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm animate-fade-in"
          (click)="closeEditor()"
        ></div>

        <div class="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md safe-area-bottom">
          <form
            class="rounded-t-3xl bg-card p-6 shadow-xl animate-slide-up"
            (ngSubmit)="saveRoom()"
          >
            <div class="mb-5 flex items-center justify-between">
              <h2 class="text-lg font-semibold text-foreground">
                {{ editingRoomId() ? 'Редактировать комнату' : 'Новая комната' }}
              </h2>
              <button
                type="button"
                (click)="closeEditor()"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-muted"
                aria-label="Закрыть"
              >
                <svg lucideX class="h-4 w-4 text-muted-foreground" aria-hidden="true"></svg>
              </button>
            </div>

            <label for="roomName" class="text-sm font-medium text-foreground">
              Название
            </label>
            <input
              id="roomName"
              name="roomName"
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
                for="customRoomColor"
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
                  id="customRoomColor"
                  name="customRoomColor"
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
export class ApartmentSetupScreenComponent {
  private readonly router = inject(Router);
  protected readonly state = inject(AppStateService);

  protected readonly rooms = this.state.rooms;
  protected readonly codeCopied = signal(false);
  protected readonly showRoomEditor = signal(false);
  protected readonly editingRoomId = signal<string | null>(null);
  protected readonly roomName = signal('');
  protected readonly roomIcon = signal('🏠');
  protected readonly roomColor = signal('bg-gray-100');
  protected readonly customColor = signal('#f4d7c5');

  protected readonly apartmentCode = computed(
    () => this.state.apartment()?.code ?? '------'
  );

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

  constructor() {
    if (!this.state.apartment()) {
      this.state.startApartmentCreation();
    }
  }

  protected goBack(): void {
    this.router.navigate(['/tasks']);
  }

  protected async copyCode(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(this.apartmentCode());
    }

    this.codeCopied.set(true);
    window.setTimeout(() => this.codeCopied.set(false), 1500);
  }

  protected openCreateEditor(): void {
    this.editingRoomId.set(null);
    this.roomName.set('');
    this.roomIcon.set('🏠');
    this.roomColor.set('bg-gray-100');
    this.customColor.set('#f4d7c5');
    this.showRoomEditor.set(true);
  }

  protected openEditEditor(room: Room): void {
    if (this.isGeneralRoom(room)) {
      return;
    }

    this.editingRoomId.set(room.id);
    this.roomName.set(room.name);
    this.roomIcon.set(room.icon);
    this.roomColor.set(room.color);
    this.customColor.set(room.color.startsWith('#') ? room.color : '#f4d7c5');
    this.showRoomEditor.set(true);
  }

  protected closeEditor(): void {
    this.showRoomEditor.set(false);
  }

  protected canSaveRoom(): boolean {
    return this.roomName().trim().length >= 2;
  }

  protected setPresetColor(color: string): void {
    this.roomColor.set(color);
  }

  protected setCustomColor(color: string): void {
    this.customColor.set(color);
    this.roomColor.set(color);
  }

  protected roomColorClass(color: string): string {
    return getRoomColorClass(color);
  }

  protected roomColorStyle(color: string): string | null {
    return getRoomColorStyle(color);
  }

  protected primaryTextClass(color: string): string {
    return shouldUseLightRoomText(color) ? 'text-white' : 'text-foreground';
  }

  protected secondaryTextClass(color: string): string {
    return shouldUseLightRoomText(color) ? 'text-white/75' : 'text-muted-foreground';
  }

  protected isGeneralRoom(room: Room): boolean {
    return room.id === 'general';
  }

  protected saveRoom(): void {
    if (!this.canSaveRoom()) {
      return;
    }

    const roomDraft = {
      name: this.roomName().trim(),
      icon: this.roomIcon(),
      color: this.roomColor()
    };
    const roomId = this.editingRoomId();

    if (roomId) {
      this.state.updateRoom(roomId, roomDraft);
    } else {
      this.state.addRoom(roomDraft);
    }

    this.closeEditor();
  }

  protected deleteRoom(roomId: string): void {
    if (roomId === 'general') {
      return;
    }

    this.state.deleteRoom(roomId);
  }

  protected finish(): void {
    if (this.rooms().length === 0) {
      return;
    }

    this.state.finishApartmentCreation();
    this.router.navigate(['/home']);
  }
}
