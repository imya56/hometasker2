import { Component, inject, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import {
  Room,
  getRoomColorClass,
  getRoomColorStyle,
  shouldUseLightRoomText
} from '../core/models';

@Component({
  selector: 'app-room-card',
  imports: [NgClass],
  template: `
    <button
      type="button"
      (click)="openRoom()"
      class="animate-scale-in w-full aspect-square p-4 rounded-2xl text-center flex flex-col items-center justify-center active:opacity-90 transition-opacity"
      [ngClass]="roomColorClass()"
      [style.background-color]="roomColorStyle()"
      [style.animation-delay.ms]="index() * 50"
    >
      <span class="text-3xl mb-2 block">{{ room().icon }}</span>
      <p class="font-medium text-sm" [ngClass]="primaryTextClass()">{{ room().name }}</p>
      <p class="text-xs mt-0.5" [ngClass]="secondaryTextClass()">
        {{ taskCount() }} {{ taskCount() === 1 ? 'task' : 'tasks' }}
      </p>
    </button>
  `
})
export class RoomCardComponent {
  private readonly router = inject(Router);

  readonly room = input.required<Room>();
  readonly taskCount = input(0);
  readonly index = input(0);

  openRoom(): void {
    this.router.navigate(['/room', this.room().id]);
  }

  protected roomColorClass(): string {
    return getRoomColorClass(this.room().color);
  }

  protected roomColorStyle(): string | null {
    return getRoomColorStyle(this.room().color);
  }

  protected primaryTextClass(): string {
    return shouldUseLightRoomText(this.room().color) ? 'text-white' : 'text-foreground';
  }

  protected secondaryTextClass(): string {
    return shouldUseLightRoomText(this.room().color)
      ? 'text-white/75'
      : 'text-muted-foreground';
  }
}
