import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { QuickAddModalComponent } from './shared/quick-add-modal.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, QuickAddModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
