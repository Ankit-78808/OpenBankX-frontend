import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { APIUsageReport, Incident, APILog } from '../models/models';

/**
 * MonitoringService — API usage reports, incidents, and gateway logs.
 *
 * Maps to:
 *   GET  /monitoring/reports       → Usage reports
 *   GET  /monitoring/incidents     → List incidents
 *   POST /monitoring/incidents     → Create incident
 *   PUT  /monitoring/incidents/{id} → Update incident
 *   GET  /gateway/logs             → API gateway logs
 */
@Injectable({ providedIn: 'root' })
export class MonitoringService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ---------- Reports ----------

  getReports(): Observable<APIUsageReport[]> {
    return this.http.get<APIUsageReport[]>(`${this.apiUrl}/monitoring/reports`);
  }

  // ---------- Incidents ----------

  getIncidents(): Observable<Incident[]> {
    return this.http.get<Incident[]>(`${this.apiUrl}/monitoring/incidents`);
  }

  createIncident(incident: Partial<Incident>): Observable<Incident> {
    return this.http.post<Incident>(`${this.apiUrl}/monitoring/incidents`, incident);
  }

  updateIncident(id: number, incident: Partial<Incident>): Observable<Incident> {
    return this.http.put<Incident>(`${this.apiUrl}/monitoring/incidents/${id}`, incident);
  }

  // ---------- Gateway Logs ----------

  getGatewayLogs(): Observable<APILog[]> {
    return this.http.get<APILog[]>(`${this.apiUrl}/gateway/logs`);
  }
}
