import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { APIProduct } from '../../core/models/models';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="page-header">
        <div><h1><i class="fas fa-boxes"></i> API Products</h1></div>
        <button class="btn btn-primary" (click)="showForm = !showForm"><i class="fas fa-plus"></i> New Product</button>
      </div>

      <!-- Create Form -->
      <div class="glass-card mb-20" *ngIf="showForm" style="max-width:560px">
        <h3 class="mb-16">Create API Product</h3>
        <div class="form-group"><label>Product Name</label>
          <input type="text" class="form-control" [(ngModel)]="newProduct.name" placeholder="e.g., Open Banking Core"></div>
        <div class="form-group"><label>Description</label>
          <textarea class="form-control" [(ngModel)]="newProduct.description" rows="2"></textarea></div>
        <div class="form-group"><label>Endpoints (JSON array)</label>
          <textarea class="form-control font-mono" [(ngModel)]="newProduct.endpointsJSON" rows="2" placeholder='["/accounts","/payments"]'></textarea></div>
        <button class="btn btn-success" (click)="create()"><i class="fas fa-check"></i> Create</button>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div></div>
      <div class="grid-2" *ngIf="!isLoading">
        <div *ngFor="let p of products" class="glass-card">
          <div class="flex items-center justify-between">
            <h4>{{ p.name }}</h4>
            <span class="badge" [ngClass]="p.status === 'ACTIVE' ? 'badge-active' : 'badge-deprecated'">{{ p.status }}</span>
          </div>
          <p class="text-sm text-muted mt-8">{{ p.description }}</p>
          <div class="mt-12">
            <span *ngFor="let ep of parseJson(p.endpointsJSON)" class="scope-pill">{{ ep }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './product-management.component.css'
})
export class ProductManagementComponent implements OnInit {
  products: APIProduct[] = [];
  isLoading = true;
  showForm = false;
  newProduct = { name: '', description: '', endpointsJSON: '', status: 'ACTIVE' };

  constructor(private productService: ProductService) {}
  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (d) => { this.products = d || []; this.isLoading = false; },
      error: () => {
        // Sample Products
        this.products = [
          { productId: 1, name: 'Open Banking Core', description: 'Core API products for AISP and PISP', endpointsJSON: '["/accounts", "/payments"]', status: 'ACTIVE' },
          { productId: 2, name: 'Premium Analytics', description: 'Advanced reporting APIs', endpointsJSON: '["/reports"]', status: 'DEPRECATED' }
        ];
        this.isLoading = false;
      }
    });
  }
  create(): void {
    this.productService.createProduct(this.newProduct as any).subscribe({
      next: (d) => { this.products.unshift(d); this.showForm = false; }
    });
  }
  parseJson(s: string): string[] { try { return JSON.parse(s); } catch { return []; } }
}
