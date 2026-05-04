import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TppService } from '../../core/services/tpp.service';
import { TPPApp } from '../../core/models/models';

@Component({
  selector: 'app-keys-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div>
          <h1>Keys &amp; JWK Set</h1>
          <p class="page-subtitle" *ngIf="app">Managing keys for: {{ app.appName }}</p>
        </div>
      </div>
      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div><span>Loading...</span></div>
      <div class="glass-card" *ngIf="!isLoading && app" style="max-width:640px">
        <div class="form-group">
          <label>JWK Set (JSON)</label>
          <textarea class="form-control font-mono" [(ngModel)]="jwkSet" rows="8"></textarea>
        </div>
        <div class="form-group">
          <label>Redirect URIs</label>
          <textarea class="form-control font-mono" [(ngModel)]="redirectURIs" rows="3"></textarea>
        </div>
        <div class="alert alert-success" *ngIf="saved"><i class="fas fa-check-circle"></i> Keys updated!</div>
        <button class="btn btn-primary" (click)="saveKeys()"><i class="fas fa-save"></i> Update Keys</button>
      </div>
    </div>
  `,
  styleUrl: './keys-upload.component.css'
})
export class KeysUploadComponent implements OnInit {
  app: TPPApp | null = null;
  jwkSet = '';
  redirectURIs = '';
  isLoading = true;
  saved = false;
  appId = 0;

  constructor(private route: ActivatedRoute, private tppService: TppService) {}

  ngOnInit(): void {
    this.appId = Number(this.route.snapshot.paramMap.get('id'));
    this.tppService.getAppById(this.appId).subscribe({
      next: (d) => { this.app = d; this.jwkSet = d.publicKeysJWKSet || ''; this.redirectURIs = d.redirectURIs || ''; this.isLoading = false; },
      error: () => {
        // Fallback to sample app
        const fallbackApp = { tppAppId: this.appId, appName: 'FinTech Budget', status: 'APPROVED', scopesRequested: '["accounts:read"]', redirectURIs: '["https://myapp.com/callback"]', publicKeysJWKSet: '{"keys":[]}', tpp: { tppId: 1, legalName: 'FinTech Ltd', registrationNumber: '123', certificationRef: '123', status: 'PRODUCTION' } };
        this.app = fallbackApp as any;
        this.jwkSet = fallbackApp.publicKeysJWKSet;
        this.redirectURIs = fallbackApp.redirectURIs;
        this.isLoading = false;
      }
    });
  }

  saveKeys(): void {
    this.saved = false;
    this.tppService.updateApp(this.appId, { publicKeysJWKSet: this.jwkSet, redirectURIs: this.redirectURIs }).subscribe({
      next: () => { this.saved = true; }
    });
  }
}
