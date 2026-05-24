import { Routes } from '@angular/router';
import { AssignScreenComponent } from './screens/assign-screen.component';
import { ApartmentSetupScreenComponent } from './screens/apartment-setup-screen.component';
import { EmptyTasksScreenComponent } from './screens/empty-tasks-screen.component';
import { HomeScreenComponent } from './screens/home-screen.component';
import { OnboardingScreenComponent } from './screens/onboarding-screen.component';
import { ProfileSetupScreenComponent } from './screens/profile-setup-screen.component';
import { RegistrationScreenComponent } from './screens/registration-screen.component';
import { RoomScreenComponent } from './screens/room-screen.component';
import { TaskDetailsScreenComponent } from './screens/task-details-screen.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'register' },
  { path: 'register', component: RegistrationScreenComponent },
  { path: 'profile', component: ProfileSetupScreenComponent },
  { path: 'tasks', component: EmptyTasksScreenComponent },
  { path: 'apartment', component: ApartmentSetupScreenComponent },
  { path: 'onboarding', component: OnboardingScreenComponent },
  { path: 'home', component: HomeScreenComponent },
  { path: 'room/:roomId', component: RoomScreenComponent },
  { path: 'task/:taskId', component: TaskDetailsScreenComponent },
  { path: 'task/:taskId/assign', component: AssignScreenComponent },
  { path: '**', redirectTo: 'register' }
];
