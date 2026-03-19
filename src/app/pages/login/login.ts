import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  authForm: FormGroup;
  isLoginMode = true;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {
    this.authForm = this.fb.group({
      name: [''], // Will be validated conditionally
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = '';
    this.authForm.reset();
    
    const nameControl = this.authForm.get('name');
    if (this.isLoginMode) {
      nameControl?.clearValidators();
    } else {
      nameControl?.setValidators([Validators.required, Validators.minLength(2)]);
    }
    nameControl?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.authForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    const obs = this.isLoginMode 
      ? this.apiService.login(this.authForm.value)
      : this.apiService.register(this.authForm.value);

    obs.subscribe({
      next: (res) => {
        this.loading = false;
        // Store user identity for both login and immediate registration success
        localStorage.setItem('userId', res.userId.toString());
        localStorage.setItem('userName', res.name);
        localStorage.setItem('userEmail', res.email);
        
        // Always redirect immediately now
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 404) {
          this.errorMessage = 'User not registered. Please create an account.';
        } else if (err.status === 400) {
          this.errorMessage = err.error || 'Invalid credentials.';
        } else {
          this.errorMessage = 'An error occurred. Please try again later.';
        }
      }
    });
  }
}
