import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginSession, TokenResponse, AuthorizeResponse, SCAEvent } from '../models/models';

/**
 * AuthService — Handles login, token management, and SCA verification.
 *
 * Stores the logged-in user session in localStorage so it persists across page reloads.
 *
 * KEY DIRECTIVES USED IN TEMPLATES THAT CONSUME THIS:
 *   *ngIf   → show/hide login errors
 *   ngModel → two-way bind form fields (email, role)
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ---------- Login / Session ----------

  /**
   * Simulated login — in Phase 1 the backend doesn't have a real /login endpoint.
   * We fetch the user list and match by email + role, then request a token.
   */
  login(email: string, role: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  /** Store session info in localStorage after successful login */
  saveSession(user: User, token: string): void {
    const session: LoginSession = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      token: token
    };
    localStorage.setItem('obx_session', JSON.stringify(session));
  }

  /** Retrieve current session from localStorage */
  getSession(): LoginSession | null {
    const data = localStorage.getItem('obx_session');
    if (data) {
      return JSON.parse(data) as LoginSession;
    }
    return null;
  }

  /** Check if user is logged in */
  isLoggedIn(): boolean {
    return this.getSession() !== null;
  }

  /** Get current user's role */
  getRole(): string {
    const session = this.getSession();
    return session ? session.role : '';
  }

  /** Get current user's ID */
  getUserId(): number {
    const session = this.getSession();
    return session ? session.userId : 0;
  }

  /** Get the stored token */
  getToken(): string {
    const session = this.getSession();
    return session ? session.token : '';
  }

  /** Logout — clear session */
  logout(): void {
    localStorage.removeItem('obx_session');
  }

  // ---------- OAuth2 Token ----------

  /** Request an access token from the backend */
  requestToken(clientId: number, userId: number, scope: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiUrl}/auth/token`, {
      clientId, userId, scope
    });
  }

  // ---------- Authorization / Consent Review ----------

  /** Get authorization details for a consent (Customer reviews this) */
  authorize(userId: number, consentId: number): Observable<AuthorizeResponse> {
    return this.http.get<AuthorizeResponse>(
      `${this.apiUrl}/auth/authorize?userId=${userId}&consentId=${consentId}`
    );
  }

  // ---------- SCA ----------

  /** Verify SCA (OTP / Device / App) */
  verifySca(userId: number, method: string, referenceId: string): Observable<SCAEvent> {
    return this.http.post<SCAEvent>(`${this.apiUrl}/auth/sca/verify`, {
      user: { userId },
      method,
      result: 'PASS',
      referenceId
    });
  }

  /** Get all SCA events (for compliance dashboard) */
  getScaEvents(): Observable<SCAEvent[]> {
    return this.http.get<SCAEvent[]>(`${this.apiUrl}/auth/sca/events`);
  }
}
