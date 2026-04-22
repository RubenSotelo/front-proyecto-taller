import { Routes } from '@angular/router';
import { PropertyList } from './features/properties/property-list/property-list';
import { Login } from './features/auth/login/login';
import { PropertyCreate } from './features/properties/property-create/property-create';
import { PropertyDetail } from './features/properties/property-detail/property-detail';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', component: PropertyList },
  { path: 'login', component: Login },
  { path: 'create', component: PropertyCreate, canActivate: [authGuard] },
  { path: 'properties/:id', component: PropertyDetail },
  { path: '**', redirectTo: '' }
];