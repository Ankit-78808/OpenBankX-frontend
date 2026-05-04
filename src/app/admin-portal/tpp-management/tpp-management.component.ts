import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TppService } from '../../core/services/tpp.service';
import { TPP } from '../../core/models/models';

@Component({
  selector: 'app-tpp-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-content">
      <div class="page-header"><div><h1><i class="fas fa-building"></i> TPP Management</h1>
        <p class="page-subtitle">Approve, reject, or suspend third-party providers</p></div>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div></div>
      <div class="glass-card" *ngIf="!isLoading">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Legal Name</th><th>Reg Number</th><th>Cert Ref</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let tpp of tpps">
              <td>#{{ tpp.tppId }}</td>
              <td><strong>{{ tpp.legalName }}</strong></td>
              <td class="font-mono text-sm">{{ tpp.registrationNumber }}</td>
              <td class="text-sm">{{ tpp.certificationRef }}</td>
              <td>
                <span class="badge" [ngClass]="{
                  'badge-sandbox': tpp.status === 'SANDBOX',
                  'badge-production': tpp.status === 'PRODUCTION',
                  'badge-suspended': tpp.status === 'SUSPENDED'
                }">{{ tpp.status }}</span>
              </td>
              <td>
                <div class="flex gap-8">
                  <button *ngIf="tpp.status === 'SANDBOX'" class="btn btn-success btn-sm" (click)="updateStatus(tpp, 'PRODUCTION')">
                    <i class="fas fa-check"></i> Promote
                  </button>
                  <button *ngIf="tpp.status !== 'SUSPENDED'" class="btn btn-danger btn-sm" (click)="updateStatus(tpp, 'SUSPENDED')">
                    <i class="fas fa-ban"></i> Suspend
                  </button>
                  <button *ngIf="tpp.status === 'SUSPENDED'" class="btn btn-success btn-sm" (click)="updateStatus(tpp, 'SANDBOX')">
                    <i class="fas fa-redo"></i> Reinstate
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="empty-state" *ngIf="tpps.length === 0"><p>No TPPs registered</p></div>
      </div>
    </div>
  `,
  styleUrl: './tpp-management.component.css'
})
export class TppManagementComponent implements OnInit {
  tpps: TPP[] = [];
  isLoading = true;

  constructor(private tppService: TppService) {}
  ngOnInit(): void {
    this.tppService.getTpps().subscribe({
      next: (d) => { this.tpps = d || []; this.isLoading = false; },
      error: () => {
        // Sample TPPs
        this.tpps = [
          { tppId: 1, legalName: 'FinTech Budget', registrationNumber: 'FCA12345', certificationRef: 'CERT-123', status: 'PRODUCTION' } as any,
          { tppId: 2, legalName: 'PayApp Lite', registrationNumber: 'FCA98765', certificationRef: 'CERT-987', status: 'SANDBOX' } as any
        ];
        this.isLoading = false;
      }
    });
  }
  updateStatus(tpp: TPP, status: string): void {
    this.tppService.updateTppStatus(tpp.tppId, status).subscribe({
      next: () => { tpp.status = status as any; }
    });
  }
}
