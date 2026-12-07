import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'lesson/:module/:slug', loadComponent: () => import('./features/lesson/lesson.component').then(m => m.LessonComponent) },
  { path: 'projects', loadComponent: () => import('./features/projects/projects.component').then(m => m.ProjectsComponent) },
  { path: 'glossary', loadComponent: () => import('./features/glossary/glossary.component').then(m => m.GlossaryComponent) },
  { path: '**', redirectTo: '' }
];
