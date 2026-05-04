import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { User } from '../core/models/models';

/**
 * LoginComponent — Email-based auto-role-detect login page.
 *
 * DIRECTIVES DEMONSTRATED:
 *   [(ngModel)]  → Two-way binding on email
 *   *ngFor       → Loop through demo users
 *   *ngIf        → Show error messages, loading spinner
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  // Demo users (rendered with *ngFor)
  demoUsers = [
    { email: 'akash@example.com',    role: 'CUSTOMER' },
    { email: 'dev@fintech.com',      role: 'TPP' },
    { email: 'ops@openbankx.com',    role: 'OPERATIONS' },
    { email: 'admin@openbankx.com',  role: 'ADMIN' }
  ];

  // Fallback sample users when backend is down
  private sampleUsers: User[] = [
    { userId: 1, name: 'Akash Kumar', role: 'CUSTOMER', email: 'akash@example.com', phone: '+91-9876543210', status: 'ACTIVE' },
    { userId: 2, name: 'Dev Singh', role: 'TPP', email: 'dev@fintech.com', phone: '+91-9876543211', status: 'ACTIVE' },
    { userId: 3, name: 'Ops Manager', role: 'OPERATIONS', email: 'ops@openbankx.com', phone: '+91-9876543212', status: 'ACTIVE' },
    { userId: 4, name: 'Admin User', role: 'ADMIN', email: 'admin@openbankx.com', phone: '+91-9876543213', status: 'ACTIVE' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  fillEmail(email: string): void {
    this.email = email;
    this.password = 'password123';
  }

  login(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter your email and password.';
      return;
    }

    this.isLoading = true;

    // Fetch users from backend and match by email (auto-detect role)
    this.authService.login(this.email, '').subscribe({
      next: (users: User[]) => {
        this.handleLogin(users);
      },
      error: () => {
        // Backend down — use sample data
        this.handleLogin(this.sampleUsers);
      }
    });
  }

  private handleLogin(users: User[]): void {
    const matchedUser = users.find(
      u => u.email.toLowerCase() === this.email.toLowerCase()
    );

    if (matchedUser) {
      if (matchedUser.password && matchedUser.password !== this.password) {
        this.errorMessage = 'Invalid password.';
        this.isLoading = false;
        return;
      }

      const simToken = 'obx_' + Math.random().toString(36).substring(2, 15);
      this.authService.saveSession(matchedUser, simToken);
      this.successMessage = `Welcome, ${matchedUser.name}! Redirecting to ${matchedUser.role} portal...`;

      // Route based on detected role
      setTimeout(() => {
        switch (matchedUser.role) {
          case 'TPP':        this.router.navigate(['/developer/dashboard']); break;
          case 'CUSTOMER':   this.router.navigate(['/customer/consents']); break;
          case 'OPERATIONS': this.router.navigate(['/operations/health']); break;
          case 'ADMIN':      this.router.navigate(['/admin/products']); break;
        }
      }, 600);
    } else {
      this.errorMessage = 'No user found with this email. Check demo accounts below or register a new account.';
      this.isLoading = false;
    }
  }
}
