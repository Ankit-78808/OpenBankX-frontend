import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Consent, ConsentEvent } from '../models/models';

/**
 * ConsentService — Manages customer consents.
 *
 * Maps to:
 *   POST /consents         → Create a consent
 *   GET  /consents         → List all consents
 *   GET  /consents/{id}    → Get one consent
 *   PUT  /consents/{id}    → Update (revoke) a consent
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  createConsent(consent: any): Observable<Consent> {
    return this.http.post<Consent>(`${this.apiUrl}/consents`, consent);
  }

  getConsents(): Observable<Consent[]> {
    return this.http.get<Consent[]>(`${this.apiUrl}/consent/users/0`);
  }

  getConsentsByUser(userId: number): Observable<Consent[]> {
    return this.http.get<Consent[]>(`${this.apiUrl}/consent/users/${userId}`);
  }

  getConsentById(id: number): Observable<Consent> {
    return this.http.get<Consent>(`${this.apiUrl}/consent/${id}`);
  }

  revokeConsent(id: number): Observable<Consent> {
    return this.http.put<Consent>(`${this.apiUrl}/consent/${id}/revoke`, {});
  }

  getConsentEvents(consentId: number): Observable<ConsentEvent[]> {
    return this.http.get<ConsentEvent[]>(`${this.apiUrl}/consent/${consentId}/events`);
  }
}
