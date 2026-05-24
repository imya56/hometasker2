import { Component, input } from '@angular/core';
import {
  LucideCheck,
  LucideHouse,
  LucideSparkles,
  LucideUsers
} from '@lucide/angular';

@Component({
  selector: 'app-icon',
  imports: [LucideCheck, LucideHouse, LucideSparkles, LucideUsers],
  template: `
    @switch (name()) {
      @case ('home') {
        <svg lucideHouse [class]="classes()" aria-hidden="true"></svg>
      }
      @case ('sparkles') {
        <svg lucideSparkles [class]="classes()" aria-hidden="true"></svg>
      }
      @case ('users') {
        <svg lucideUsers [class]="classes()" aria-hidden="true"></svg>
      }
      @default {
        <svg lucideCheck [class]="classes()" aria-hidden="true"></svg>
      }
    }
  `
})
export class AppIconComponent {
  readonly name = input<'home' | 'sparkles' | 'users' | 'check'>('home');
  readonly classes = input('');
}
