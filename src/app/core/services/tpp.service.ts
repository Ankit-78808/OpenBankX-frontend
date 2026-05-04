import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TPP, TPPApp, AppStats } from '../models/models';

/**
 * TppService — Manages TPP companies and their applications.
 *
 * Maps to:
 *   POST /tpp/register  → Register a new TPP
 *   GET  /tpp           → List all TPPs
 *   POST /apps          → Register an app
 *   GET  /apps          → List all apps
 *   GET  /apps/{id}/stats → Get app usage stats
 */
@Injectable({ providedIn: 'root' })
export class TppService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ---------- TPP Company ----------

  registerTpp(tpp: Partial<TPP>): Observable<TPP> {
    return this.http.post<TPP>(`${this.apiUrl}/tpp/register`, tpp);
  }

  getTpps(): Observable<TPP[]> {
    return this.http.get<TPP[]>(`${this.apiUrl}/tpp`);
  }

  getTppById(id: number): Observable<TPP> {
    return this.http.get<TPP>(`${this.apiUrl}/tpp/${id}`);
  }

  updateTppStatus(id: number, status: string): Observable<TPP> {
    return this.http.put<TPP>(`${this.apiUrl}/tpp/${id}`, { status });
  }

  // ---------- TPP Applications ----------

  getApps(): Observable<TPPApp[]> {
    return this.http.get<TPPApp[]>(`${this.apiUrl}/tpp/1/apps`);
  }

  getAppById(id: number): Observable<TPPApp> {
    return this.http.get<TPPApp>(`${this.apiUrl}/tpp/apps/${id}`);
  }

  createApp(app: Partial<TPPApp>): Observable<TPPApp> {
    return this.http.post<TPPApp>(`${this.apiUrl}/tpp/1/apps`, app);
  }

  updateApp(id: number, app: Partial<TPPApp>): Observable<TPPApp> {
    return this.http.put<TPPApp>(`${this.apiUrl}/tpp/apps/${id}`, app);
  }

  getAppStats(appId: number): Observable<AppStats> {
    return this.http.get<AppStats>(`${this.apiUrl}/tpp/apps/${appId}/stats`);
  }
}
