import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div><h1><i class="fas fa-users"></i> User Management</h1></div>
        <button class="btn btn-primary" (click)="showForm = !showForm"><i class="fas fa-plus"></i> Add User</button>
      </div>

      <div class="glass-card mb-20" *ngIf="showForm" style="max-width:480px">
        <h3 class="mb-16">Create User</h3>
        <div class="form-group"><label>Name</label><input type="text" class="form-control" [(ngModel)]="newUser.name"></div>
        <div class="form-group"><label>Email</label><input type="email" class="form-control" [(ngModel)]="newUser.email"></div>
        <div class="form-group"><label>Phone</label><input type="text" class="form-control" [(ngModel)]="newUser.phone"></div>
        <div class="form-group"><label>Role</label>
          <select class="form-control" [(ngModel)]="newUser.role">
            <option *ngFor="let r of roles" [value]="r">{{ r }}</option>
          </select></div>
        <button class="btn btn-success" (click)="createUser()"><i class="fas fa-check"></i> Create</button>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div></div>
      <div class="glass-card" *ngIf="!isLoading">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let u of users">
              <td>#{{ u.userId }}</td>
              <td><strong>{{ u.name }}</strong></td>
              <td class="text-sm">{{ u.email }}</td>
              <td><span class="badge badge-info">{{ u.role }}</span></td>
              <td><span class="badge" [ngClass]="u.status === 'ACTIVE' ? 'badge-active' : 'badge-locked'">{{ u.status }}</span></td>
              <td>
                <button class="btn btn-sm" [ngClass]="u.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'" (click)="toggleStatus(u)">
                  {{ u.status === 'ACTIVE' ? 'Lock' : 'Unlock' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  isLoading = true;
  showForm = false;
  roles = ['CUSTOMER', 'TPP', 'OPERATIONS', 'ADMIN'];
  newUser: any = { name: '', email: '', phone: '', role: 'CUSTOMER', status: 'ACTIVE' };

  constructor(private userService: UserService) {}
  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: (d) => { this.users = d || []; this.isLoading = false; },
      error: () => {
        // Sample Users
        this.users = [
          { userId: 1, name: 'Alice Smith', email: 'alice@example.com', role: 'CUSTOMER', status: 'ACTIVE' } as any,
          { userId: 2, name: 'Bob Jones', email: 'bob@example.com', role: 'TPP', status: 'ACTIVE' } as any,
          { userId: 3, name: 'Admin User', email: 'admin@openbankx.com', role: 'ADMIN', status: 'ACTIVE' } as any
        ];
        this.isLoading = false;
      }
    });
  }
  createUser(): void {
    this.userService.createUser(this.newUser).subscribe({
      next: (d) => { this.users.unshift(d); this.showForm = false; }
    });
  }
  toggleStatus(u: User): void {
    const newStatus = u.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    this.userService.updateUser(u.userId, { status: newStatus } as any).subscribe({
      next: () => { u.status = newStatus as any; }
    });
  }
}
