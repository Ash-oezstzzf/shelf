import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'pantry', title: 'Pantry · Shelf', loadComponent: () => import('./pages/pantry/pantry.page').then((m) => m.PantryPage) },
      { path: 'stats', title: 'Stats · Shelf', loadComponent: () => import('./pages/stats/stats.page').then((m) => m.StatsPage) },
      { path: 'settings', title: 'Settings · Shelf', loadComponent: () => import('./pages/settings/settings.page').then((m) => m.SettingsPage) },
      { path: '', redirectTo: 'pantry', pathMatch: 'full' },
    ],
  },
  { path: 'item/new', title: 'Add item · Shelf', loadComponent: () => import('./pages/item-editor/item-editor.page').then((m) => m.ItemEditorPage) },
  { path: 'item/:id', title: 'Edit item · Shelf', loadComponent: () => import('./pages/item-editor/item-editor.page').then((m) => m.ItemEditorPage) },
  { path: '', redirectTo: 'tabs/pantry', pathMatch: 'full' },
  { path: '**', redirectTo: 'tabs/pantry' },
];
