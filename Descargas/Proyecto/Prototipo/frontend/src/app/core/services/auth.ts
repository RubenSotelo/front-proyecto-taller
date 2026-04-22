import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { tap, Observable, BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/autenticacion`;

  private currentUserSubject = new BehaviorSubject<any>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isLoggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  private hasToken(): boolean {
    return !!localStorage.getItem('visionhome_token');
  }

  private getUserFromStorage(): any {
    const userStr = localStorage.getItem('visionhome_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  login(correo: string, contrasena: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { correo, contrasena })
      .pipe(
        tap((res) => {
          if (res.datos && res.datos.token) {
            localStorage.setItem('visionhome_token', res.datos.token);
            localStorage.setItem('visionhome_user', JSON.stringify(res.datos.usuario));
            this.isLoggedInSubject.next(true);
            this.currentUserSubject.next(res.datos.usuario);
          }
        })
      );
  }

  registro(datosUsuario: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/registro`, datosUsuario);
  }

  logout() {
    localStorage.removeItem('visionhome_token');
    localStorage.removeItem('visionhome_user');
    this.isLoggedInSubject.next(false);
    this.currentUserSubject.next(null);
  }
}