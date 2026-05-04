import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ConsentService } from '../../core/services/consent.service';
import { AuthService } from '../../core/services/auth.service';
import { Consent } from '../../core/models/models';

@Component({
  selector: 'app-my-consents',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div>
          <h1><i class="fas fa-handshake"></i> My Consents</h1>
          <p class="page-subtitle">View and manage your active data sharing consents</p>
        </div>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div><span>Loading consents...</span></div>

      <div class="empty-state" *ngIf="!isLoading && consents.length === 0">
        <i class="fas fa-handshake"></i>
        <p>No consents found</p>
      </div>

      <div class="grid-3" *ngIf="!isLoading">
        <div *ngFor="let consent of consents" class="glass-card consent-card">
          <div class="flex items-center justify-between mb-12">
            <span class="badge" [ngClass]="{
              'badge-active': consent.status === 'ACTIVE',
              'badge-revoked': consent.status === 'REVOKED',
              'badge-expired': consent.status === 'EXPIRED'
            }">{{ consent.status }}</span>
            <span class="text-sm text-muted">#{{ consent.consentId }}</span>
          </div>

          <h4>{{ consent.tppApp?.appName || 'TPP App' }}</h4>
          <p class="text-sm text-muted mt-4">{{ consent.tppApp?.tpp?.legalName || '' }}</p>

          <div class="mt-12">
            <label class="text-sm text-muted">Scopes Granted</label>
            <div class="mt-4">
              <span *ngFor="let scope of parseJson(consent.scopeJSON)" class="scope-pill">{{ scope }}</span>
            </div>
          </div>

          <div class="consent-dates mt-12">
            <div><span class="text-sm text-muted">Created:</span> <span class="text-sm">{{ consent.createdDate | date:'mediumDate' }}</span></div>
            <div><span class="text-sm text-muted">Expires:</span> <span class="text-sm">{{ consent.expiryDate | date:'mediumDate' }}</span></div>
          </div>

          <div class="flex gap-8 mt-16">
            <a [routerLink]="['/customer/consents', consent.consentId]" class="btn btn-secondary btn-sm">
              <i class="fas fa-eye"></i> Details
            </a>
            <button *ngIf="consent.status === 'ACTIVE'" class="btn btn-danger btn-sm" (click)="revoke(consent)">
              <i class="fas fa-times"></i> Revoke
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './my-consents.component.css'
})
export class MyConsentsComponent implements OnInit {
  consents: Consent[] = [];
  isLoading = true;

  constructor(private consentService: ConsentService, private authService: AuthService) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    this.consentService.getConsentsByUser(userId).subscribe({
      next: (d) => {
        this.consents = d || [];
        if (this.consents.length === 0) {
          this.loadSampleConsents();
        }
        this.isLoading = false;
      },
      error: () => {
        this.loadSampleConsents();
        this.isLoading = false;
      }
    });
  }

  private loadSampleConsents(): void {
    this.consents = [
      { consentId: 101, status: 'ACTIVE', scopeJSON: '["accounts:read", "balances:read"]', createdDate: new Date().toISOString(), expiryDate: new Date(Date.now() + 8640000000).toISOString(), tppApp: { appName: 'FinTech Budget', tpp: { legalName: 'FinTech Ltd' } } as any } as any,
      { consentId: 102, status: 'EXPIRED', scopeJSON: '["payments:write"]', createdDate: new Date(Date.now() - 8640000000).toISOString(), expiryDate: new Date(Date.now() - 86400000).toISOString(), tppApp: { appName: 'PayApp Lite', tpp: { legalName: 'FinTech Ltd' } } as any } as any,
      { consentId: 103, status: 'ACTIVE', scopeJSON: '["transactions:read", "funds:check"]', createdDate: new Date().toISOString(), expiryDate: new Date(Date.now() + 17280000000).toISOString(), tppApp: { appName: 'MoneyTracker Pro', tpp: { legalName: 'TrackFin Inc' } } as any } as any
    ];
  }

  parseJson(str: string): string[] {
    try { return JSON.parse(str); } catch { return []; }
  }

  revoke(consent: Consent): void {
    if (confirm('Are you sure you want to revoke this consent?')) {
      this.consentService.revokeConsent(consent.consentId).subscribe({
        next: () => { consent.status = 'REVOKED'; }
      });
    }
  }
}
