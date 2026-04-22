import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoginMode = true; 
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  loginForm: FormGroup = this.fb.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(8)]]
  });

  registerForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(8)]]
  });

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onLoginSubmit() {
    if (this.loginForm.invalid) return;
    this.isLoading = true;
    this.errorMessage = '';
    
    const { correo, contrasena } = this.loginForm.value;

    this.authService.login(correo, contrasena).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/']); 
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.mensaje || err.error?.message || 'Error al iniciar sesión. Verifica tus credenciales.';
      }
    });
  }

  onRegisterSubmit() {
    if (this.registerForm.invalid) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.registro(this.registerForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = '¡Cuenta creada! Ya puedes iniciar sesión.';
        // Después de 3 segundos, lo movemos automáticamente al login
        setTimeout(() => this.toggleMode(), 3000); 
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.mensaje || err.error?.message || 'Error al crear la cuenta. El correo podría estar en uso.';
      }
    });
  }
}