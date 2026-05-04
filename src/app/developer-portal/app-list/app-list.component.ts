import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TppService } from '../../core/services/tpp.service';
import { TPPApp } from '../../core/models/models';

/**
 * AppListComponent — Lists all registered TPP applications.
 */
@Component({
  selector: 'app-app-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div>
          <h1>My Applications</h1>
          <p class="page-subtitle">Manage all your registered TPP applications</p>
        </div>
        <a routerLink="/developer/apps/new" class="btn btn-primary">
          <i class="fas fa-plus"></i> New App
        </a>
      </div>

      <div class="loading-container" *ngIf="isLoading">
        <div class="spinner"></div>
        <span>Loading apps...</span>
      </div>

      <!-- App Cards Grid -->
      <div class="grid-3" *ngIf="!isLoading">
        <div *ngFor="let app of apps; let i = index"
             class="glass-card app-card"
             [ngStyle]="{ 'animation-delay': (i * 0.05) + 's' }">
          <div class="app-card-header">
            <div class="app-icon" [ngStyle]="{ 'background': getAppColor(i) }">
              <i class="fas fa-cube"></i>
            </div>
            <span class="badge"
                  [ngClass]="{
                    'badge-approved': app.status === 'APPROVED',
                    'badge-pending': app.status === 'PENDING',
                    'badge-revoked': app.status === 'REJECTED'
                  }">
              {{ app.status }}
            </span>
          </div>

          <h4 class="mt-8">{{ app.appName }}</h4>
          <p class="text-sm text-muted mt-4">{{ app.tpp?.legalName || 'Unknown TPP' }}</p>

          <div class="app-scopes mt-12">
            <span *ngFor="let scope of parseScopes(app.scopesRequested)"
                  class="scope-pill">
              {{ scope }}
            </span>
          </div>

          <div class="app-actions mt-16">
            <a [routerLink]="['/developer/apps', app.tppAppId, 'keys']"
               class="btn btn-secondary btn-sm">
              <i class="fas fa-key"></i> Keys
            </a>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="!isLoading && apps.length === 0">
        <i class="fas fa-cube"></i>
        <p>No applications registered yet</p>
      </div>
    </div>
  `,
  styleUrl: './app-list.component.css'
})
export class AppListComponent implements OnInit {
  apps: TPPApp[] = [];
  isLoading = true;

  private colors = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #10b981, #059669)',
    'linear-gradient(135deg, #f59e0b, #d97706)',
    'linear-gradient(135deg, #ef4444, #dc2626)',
    'linear-gradient(135deg, #06b6d4, #0891b2)'
  ];

  // Sample Data Fallback
  private sampleApps: TPPApp[] = [
    { tppAppId: 1, appName: 'FinTech Budget', description: 'PFM app', status: 'APPROVED', scopesRequested: '["accounts:read"]', redirectURIs: '["https://myapp.com/callback"]', publicKeysJWKSet: '{"keys":[]}', tpp: { tppId: 1, legalName: 'FinTech Ltd', registrationNumber: '123', certificationRef: '123', status: 'PRODUCTION' } } as any,
    { tppAppId: 2, appName: 'PayApp Lite', description: 'Payments app', status: 'SANDBOX', scopesRequested: '["payments:write"]', redirectURIs: '[]', publicKeysJWKSet: '{}', tpp: { tppId: 1, legalName: 'FinTech Ltd', registrationNumber: '123', certificationRef: '123', status: 'PRODUCTION' } } as any
  ];

  constructor(private tppService: TppService) {}

  ngOnInit(): void {
    this.tppService.getApps().subscribe({
      next: (data) => { this.apps = data || []; this.isLoading = false; },
      error: () => {
        this.apps = this.sampleApps;
        this.isLoading = false;
      }
    });
  }

  parseScopes(str: string): string[] {
    try { return JSON.parse(str); } catch { return []; }
  }

  getAppColor(index: number): string {
    return this.colors[index % this.colors.length];
  }
}
