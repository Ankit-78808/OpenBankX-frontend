import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { APIProduct, APIPlan, TPPSubscription } from '../models/models';

/**
 * ProductService — API Products, Plans, and Subscriptions.
 *
 * Maps to:
 *   GET/POST /products         → Product CRUD
 *   GET/POST /plans            → Plan CRUD
 *   GET/POST /subscriptions    → Subscription CRUD
 */
@Injectable({ providedIn: 'root' })
export class ProductService {

  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ---------- API Products ----------

  getProducts(): Observable<APIProduct[]> {
    return this.http.get<APIProduct[]>(`${this.apiUrl}/monetization/products`);
  }

  createProduct(product: Partial<APIProduct>): Observable<APIProduct> {
    return this.http.post<APIProduct>(`${this.apiUrl}/monetization/products`, product);
  }

  updateProduct(id: number, product: Partial<APIProduct>): Observable<APIProduct> {
    return this.http.put<APIProduct>(`${this.apiUrl}/monetization/products/${id}`, product);
  }

  // ---------- API Plans ----------

  getPlans(): Observable<APIPlan[]> {
    return this.http.get<APIPlan[]>(`${this.apiUrl}/monetization/products/1/plans`);
  }

  createPlan(plan: Partial<APIPlan>): Observable<APIPlan> {
    return this.http.post<APIPlan>(`${this.apiUrl}/monetization/products/1/plans`, plan);
  }

  updatePlan(id: number, plan: Partial<APIPlan>): Observable<APIPlan> {
    return this.http.put<APIPlan>(`${this.apiUrl}/monetization/products/1/plans/${id}`, plan);
  }

  // ---------- Subscriptions ----------

  getSubscriptions(): Observable<TPPSubscription[]> {
    return this.http.get<TPPSubscription[]>(`${this.apiUrl}/monetization/subscriptions/apps/1`);
  }

  createSubscription(sub: Partial<TPPSubscription>): Observable<TPPSubscription> {
    return this.http.post<TPPSubscription>(`${this.apiUrl}/monetization/subscriptions`, sub);
  }
}
