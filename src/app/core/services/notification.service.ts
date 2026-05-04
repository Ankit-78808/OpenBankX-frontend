import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Notification } from '../models/models';

/**
 * NotificationService — In-app notifications.
 *
 * Maps to:
 *   GET /notifications              → List notifications for a user
 *   PUT /notifications/{id}/read    → Mark notification as read
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getNotifications(recipientId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      `${this.apiUrl}/notifications?recipientId=${recipientId}`
    );
  }

  getAllNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/notifications`);
  }

  markAsRead(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.apiUrl}/notifications/${id}`, { status: 'READ' });
  }
}
