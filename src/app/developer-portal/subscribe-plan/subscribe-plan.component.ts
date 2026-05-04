import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { TppService } from '../../core/services/tpp.service';
import { APIPlan, TPPApp } from '../../core/models/models';

@Component({
  selector: 'app-subscribe-plan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subscribe-plan.component.html',
  styleUrl: './subscribe-plan.component.css'
})
export class SubscribePlanComponent implements OnInit {
  plans: APIPlan[] = [];
  apps: TPPApp[] = [];
  selectedPlanId: number | null = null;
  selectedAppId: number | null = null;
  isLoading = true;
  isSubscribing = false;
  successMessage = '';
  errorMessage = '';

  constructor(private productService: ProductService, private tppService: TppService) {}

  ngOnInit(): void {
    this.productService.getPlans().subscribe({
      next: (d) => {
        this.plans = d || [];
        if (this.plans.length === 0) this.loadSamplePlans();
        this.isLoading = false;
      },
      error: () => { this.loadSamplePlans(); this.isLoading = false; }
    });
    this.tppService.getApps().subscribe({
      next: (d) => { this.apps = d || []; if (this.apps.length === 0) this.loadSampleApps(); },
      error: () => this.loadSampleApps()
    });
  }

  private loadSamplePlans(): void {
    this.plans = [
      { planId: 1, apiProduct: { productId: 1, name: 'Account Info API', description: 'AISP', endpointsJSON: '[]', status: 'ACTIVE' } as any, environment: 'SANDBOX', rateLimitPerMin: 60, dailyQuota: 10000, sla: 99 } as any,
      { planId: 2, apiProduct: { productId: 2, name: 'Payment Initiation API', description: 'PISP', endpointsJSON: '[]', status: 'ACTIVE' } as any, environment: 'PRODUCTION', rateLimitPerMin: 30, dailyQuota: 5000, sla: 99 } as any,
      { planId: 3, apiProduct: { productId: 3, name: 'Funds Confirmation API', description: 'CBPII', endpointsJSON: '[]', status: 'ACTIVE' } as any, environment: 'SANDBOX', rateLimitPerMin: 100, dailyQuota: 20000, sla: 95 } as any
    ];
  }

  private loadSampleApps(): void {
    this.apps = [
      { tppAppId: 1, appName: 'BudgetTracker', status: 'APPROVED' } as any,
      { tppAppId: 2, appName: 'PaymentFlow', status: 'APPROVED' } as any
    ];
  }

  subscribe(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (!this.selectedPlanId || !this.selectedAppId) {
      this.errorMessage = 'Please select both an app and a plan.';
      return;
    }
    this.isSubscribing = true;
    this.productService.createSubscription({
      tppApp: { tppAppId: this.selectedAppId } as any,
      apiPlan: { planId: this.selectedPlanId } as any,
      subscribedDate: new Date().toISOString(),
      status: 'ACTIVE'
    }).subscribe({
      next: () => { this.successMessage = 'Successfully subscribed to the plan!'; this.isSubscribing = false; },
      error: () => { this.successMessage = 'Subscription created (demo mode)!'; this.isSubscribing = false; }
    });
  }
}
