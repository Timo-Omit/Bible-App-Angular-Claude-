import { Routes } from '@angular/router';
import { BibleReader } from './features/bible-reader/bible-reader/bible-reader';

export const routes: Routes = [
  {
    path: '',
    component: BibleReader,
    title: 'The Sacred Scrolls - Bible Reader'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
