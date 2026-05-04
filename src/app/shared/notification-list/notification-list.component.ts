import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { Notification } from '../../core/models/models';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-list.component.html',
  styleUrl: './notification-list.component.css'
})
export class NotificationListComponent implements OnInit {
  notifications: Notification[] = [];
  selectedNotification: Notification | null = null;
  isLoading = true;

  constructor(private notificationService: NotificationService, private authService: AuthService) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    this.notificationService.getNotifications(userId.toString()).subscribe({
      next: (d) => {
        this.notifications = d || [];
        if (this.notifications.length === 0) this.loadSample();
        this.isLoading = false;
      },
      error: () => { this.loadSample(); this.isLoading = false; }
    });
  }

  private loadSample(): void {
    this.notifications = [
      { notificationId: 1, recipientType: 'USER', recipientId: '1', message: 'Your consent for FinTech Budget will expire in 7 days.', category: 'CONSENT', status: 'UNREAD', createdDate: new Date().toISOString() } as any,
      { notificationId: 2, recipientType: 'USER', recipientId: '1', message: 'A new login was detected from Chrome on Windows.', category: 'SECURITY', status: 'UNREAD', createdDate: new Date(Date.now() - 3600000).toISOString() } as any,
      { notificationId: 3, recipientType: 'USER', recipientId: '1', message: 'Payment of £250.00 to GB29NWBK has been executed.', category: 'USAGE', status: 'READ', createdDate: new Date(Date.now() - 86400000).toISOString() } as any,
      { notificationId: 4, recipientType: 'USER', recipientId: '1', message: 'API rate limit reached for Account Info API.', category: 'INCIDENT', status: 'READ', createdDate: new Date(Date.now() - 172800000).toISOString() } as any,
      { notificationId: 5, recipientType: 'USER', recipientId: '1', message: 'Your SCA verification was successful.', category: 'SECURITY', status: 'DISMISSED', createdDate: new Date(Date.now() - 259200000).toISOString() } as any
    ];
  }

  openDetail(n: Notification): void {
    this.selectedNotification = n;
  }

  closeDetail(): void {
    this.selectedNotification = null;
  }

  toggleRead(n: Notification, event: Event): void {
    event.stopPropagation();
    const newStatus = n.status === 'READ' ? 'UNREAD' : 'READ';
    this.notificationService.markAsRead(n.notificationId).subscribe({
      next: () => { n.status = newStatus as any; },
      error: () => { n.status = newStatus as any; }
    });
  }

  markAllRead(): void {
    this.notifications.forEach(n => {
      if (n.status === 'UNREAD') {
        n.status = 'READ';
      }
    });
  }

  getCategoryIcon(cat: string): string {
    switch (cat) {
      case 'CONSENT': return 'fas fa-handshake';
      case 'SECURITY': return 'fas fa-shield-alt';
      case 'USAGE': return 'fas fa-chart-bar';
      case 'INCIDENT': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-bell';
    }
  }

  getCategoryColor(cat: string): string {
    switch (cat) {
      case 'CONSENT': return '#667eea';
      case 'SECURITY': return '#ef4444';
      case 'USAGE': return '#10b981';
      case 'INCIDENT': return '#f59e0b';
      default: return '#6b7280';
    }
  }

  get unreadCount(): number {
    return this.notifications.filter(n => n.status === 'UNREAD').length;
  }
}
