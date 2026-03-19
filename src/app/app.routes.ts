import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { ApiManagementComponent } from './pages/api-management/api-management';
import { ApiTestingComponent } from './pages/api-testing/api-testing';
import { AnalyticsComponent } from './pages/analytics/analytics';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'api-management', component: ApiManagementComponent },
  { path: 'api-testing', component: ApiTestingComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: '**', redirectTo: '/dashboard' }
];
