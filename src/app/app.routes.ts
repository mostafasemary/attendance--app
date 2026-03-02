import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { ActivateAccount } from './auth/activate-account/activate-account';
import { Protected } from './protected/protected';
import { authGuard } from './auth/auth-guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'activate', component: ActivateAccount },
  { path: 'dashboard', component: Protected, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
