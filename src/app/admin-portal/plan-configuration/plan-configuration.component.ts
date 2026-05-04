import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { APIPlan } from '../../core/models/models';

@Component({
  selector: 'app-plan-configuration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div><h1><i class="fas fa-sliders-h"></i> Plan Configuration</h1>
          <p class="page-subtitle">Configure rate limits, quotas, and SLA targets</p></div>
        <button class="btn btn-primary" (click)="showForm = !showForm"><i class="fas fa-plus"></i> New Plan</button>
      </div>

      <div class="glass-card mb-20" *ngIf="showForm" style="max-width:560px">
        <h3 class="mb-16">Create Plan</h3>
        <div class="form-group"><label>Product ID</label>
          <input type="number" class="form-control" [(ngModel)]="newPlan.productId" placeholder="1"></div>
        <div class="form-group"><label>Environment</label>
          <select class="form-control" [(ngModel)]="newPlan.environment">
            <option value="SANDBOX">Sandbox</option><option value="PRODUCTION">Production</option>
          </select></div>
        <div class="form-group"><label>Rate Limit/min</label>
          <input type="number" class="form-control" [(ngModel)]="newPlan.rateLimitPerMin"></div>
        <div class="form-group"><label>Daily Quota</label>
          <input type="number" class="form-control" [(ngModel)]="newPlan.dailyQuota"></div>
        <div class="form-group"><label>SLA (ms)</label>
          <input type="number" class="form-control" [(ngModel)]="newPlan.sla"></div>
        <button class="btn btn-success" (click)="create()"><i class="fas fa-check"></i> Create</button>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div></div>
      <div class="glass-card" *ngIf="!isLoading">
        <table class="data-table">
          <thead><tr><th>Plan ID</th><th>Product</th><th>Environment</th><th>Rate/min</th><th>Daily Quota</th><th>SLA</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of plans">
              <td>#{{ p.planId }}</td>
              <td>{{ p.apiProduct?.name || 'N/A' }}</td>
              <td><span class="badge" [ngClass]="p.environment === 'SANDBOX' ? 'badge-sandbox' : 'badge-production'">{{ p.environment }}</span></td>
              <td>{{ p.rateLimitPerMin | number }}</td>
              <td>{{ p.dailyQuota | number }}</td>
              <td>{{ p.sla }}ms</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrl: './plan-configuration.component.css'
})
export class PlanConfigurationComponent implements OnInit {
  plans: APIPlan[] = [];
  isLoading = true;
  showForm = false;
  newPlan: any = { productId: 1, environment: 'SANDBOX', rateLimitPerMin: 100, dailyQuota: 1000, sla: 500 };

  constructor(private productService: ProductService) {}
  ngOnInit(): void {
    this.productService.getPlans().subscribe({
      next: (d) => { this.plans = d || []; this.isLoading = false; },
      error: () => {
        // Sample Plans
        this.plans = [
          { planId: 1, environment: 'SANDBOX', rateLimitPerMin: 100, dailyQuota: 1000, sla: 500, apiProduct: { name: 'Open Banking Core' } as any },
          { planId: 2, environment: 'PRODUCTION', rateLimitPerMin: 500, dailyQuota: 10000, sla: 100, apiProduct: { name: 'Open Banking Core' } as any }
        ];
        this.isLoading = false;
      }
    });
  }
  create(): void {
    this.productService.createPlan({ ...this.newPlan, apiProduct: { productId: this.newPlan.productId } } as any).subscribe({
      next: (d) => { this.plans.unshift(d); this.showForm = false; }
    });
  }
}
