import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html'
})
export class Navbar implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = false;
  userName = '';
  userRole = '';
  isMenuOpen = false;

  private authSub!: Subscription;
  private userSub!: Subscription;

  ngOnInit(): void {
    // Escucha en tiempo real si el usuario está conectado
    this.authSub = this.authService.isLoggedIn$.subscribe(status => this.isLoggedIn = status);
    
    // Escucha en tiempo real los datos del usuario
    this.userSub = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.userName = user.nombre;
        this.userRole = user.rol;
      } else {
        this.userName = '';
        this.userRole = '';
      }
    });
  }

  ngOnDestroy(): void {
    if (this.authSub) this.authSub.unsubscribe();
    if (this.userSub) this.userSub.unsubscribe();
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']); 
  }
}