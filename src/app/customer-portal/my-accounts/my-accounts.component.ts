import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../core/services/account.service';
import { AuthService } from '../../core/services/auth.service';
import { AccountRef, TransactionRef } from '../../core/models/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-accounts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-content">
      <div class="page-header"><div><h1><i class="fas fa-wallet"></i> My Accounts</h1>
        <p class="page-subtitle">View your bank accounts and transaction history</p></div>
      </div>

      <div class="loading-container" *ngIf="isLoading"><div class="spinner"></div><span>Loading accounts...</span></div>

      <div *ngIf="!isLoading">
        <div class="grid-2 mb-20">
          <div *ngFor="let acc of accounts" class="glass-card account-card"
               (click)="loadTransactions(acc)"
               [ngClass]="{ 'selected-account': selectedAccount?.accountId === acc.accountId }">
            <div class="flex items-center justify-between">
              <div class="acc-icon" [ngStyle]="{ 'background': acc.type === 'SAVINGS' ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#667eea,#764ba2)' }">
                <i [ngClass]="acc.type === 'SAVINGS' ? 'fas fa-piggy-bank' : 'fas fa-credit-card'"></i>
              </div>
              <div class="text-right">
                <span class="badge" [ngClass]="'badge-' + acc.status.toLowerCase()">{{ acc.status }}</span>
                <div class="balance-display mt-8" *ngIf="accBalances[acc.accountId]">
                  <span class="text-xs text-muted">Available Funds</span><br>
                  <strong class="font-mono text-lg">{{ accBalances[acc.accountId].balanceAmount | number:'1.2-2' }} {{ accBalances[acc.accountId].currency }}</strong>
                </div>
              </div>
            </div>
            <h4 class="mt-12 font-mono">{{ acc.accountNumberMasked }}</h4>
            <div class="flex items-center justify-between mt-8">
              <span class="text-sm text-muted">{{ acc.type }}</span>
              <span class="badge badge-info">{{ acc.currency }}</span>
            </div>
          </div>
        </div>

        <!-- Transactions -->
        <div class="glass-card" *ngIf="selectedAccount">
          <div class="flex justify-between items-center mb-16">
            <h3>Transactions — {{ selectedAccount.accountNumberMasked }}</h3>
            <button class="btn btn-primary btn-sm" (click)="initiatePayment()"><i class="fas fa-paper-plane"></i> Initiate Payment</button>
          </div>
          <div class="loading-container" *ngIf="txnLoading"><div class="spinner"></div></div>
          <div class="empty-state" *ngIf="!txnLoading && transactions.length === 0">
            <i class="fas fa-receipt"></i><p>No transactions found</p>
          </div>
          <table class="data-table" *ngIf="!txnLoading && transactions.length > 0">
            <thead><tr><th>Date</th><th>Description</th><th>Type</th><th class="text-right">Amount</th></tr></thead>
            <tbody>
              <tr *ngFor="let txn of transactions">
                <td class="text-sm">{{ txn.txnDate | date:'mediumDate' }}</td>
                <td>{{ txn.narrative }}</td>
                <td><span class="badge" [ngClass]="txn.txnType === 'CREDIT' ? 'badge-active' : 'badge-revoked'">{{ txn.txnType }}</span></td>
                <td class="text-right font-mono" [ngStyle]="{ 'color': txn.txnType === 'CREDIT' ? '#10b981' : '#ef4444' }">
                  {{ txn.txnType === 'CREDIT' ? '+' : '-' }}{{ txn.amount | number:'1.2-2' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styleUrl: './my-accounts.component.css'
})
export class MyAccountsComponent implements OnInit {
  accounts: AccountRef[] = [];
  transactions: TransactionRef[] = [];
  selectedAccount: AccountRef | null = null;
  accBalances: { [key: number]: any } = {};
  isLoading = true;
  txnLoading = false;

  constructor(private accountService: AccountService, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    this.accountService.getAccounts(userId).subscribe({
      next: (d) => { 
        this.accounts = d || []; 
        if (this.accounts.length === 0) {
          this.loadSampleAccounts();
        } else {
          this.accounts.forEach(a => this.fetchBalance(a.accountId));
        }
        this.isLoading = false; 
      },
      error: () => {
        this.loadSampleAccounts();
        this.isLoading = false;
      }
    });
  }

  private loadSampleAccounts(): void {
    this.accounts = [
      { accountId: 1, accountNumberMasked: '****1234', type: 'SAVINGS', currency: 'GBP', status: 'ACTIVE' } as any,
      { accountId: 2, accountNumberMasked: '****5678', type: 'CHECKING', currency: 'GBP', status: 'ACTIVE' } as any
    ];
    this.accBalances[1] = { balanceAmount: 12500.50, currency: 'GBP' };
    this.accBalances[2] = { balanceAmount: 340.20, currency: 'GBP' };
  }

  fetchBalance(accountId: number): void {
    this.accountService.getAccountBalance(accountId).subscribe({
      next: (res) => { this.accBalances[accountId] = res; },
      error: () => { 
        this.accBalances[accountId] = { balanceAmount: 10000.00, currency: 'GBP' };
      }
    });
  }

  initiatePayment(): void {
    this.router.navigate(['/customer/payment-initiate']);
  }

  loadTransactions(acc: AccountRef): void {
    this.selectedAccount = acc;
    this.txnLoading = true;
    this.accountService.getTransactions(acc.accountId).subscribe({
      next: (d) => { 
        this.transactions = d || []; 
        if (this.transactions.length === 0) {
          this.loadSampleTransactions();
        }
        this.txnLoading = false; 
      },
      error: () => {
        this.loadSampleTransactions();
        this.txnLoading = false;
      }
    });
  }

  private loadSampleTransactions(): void {
    this.transactions = [
      { transactionId: 101, txnDate: new Date().toISOString(), narrative: 'Coffee Shop', txnType: 'DEBIT', amount: 4.50 } as any,
      { transactionId: 102, txnDate: new Date(Date.now() - 86400000).toISOString(), narrative: 'Salary Transfer', txnType: 'CREDIT', amount: 2500.00 } as any,
      { transactionId: 103, txnDate: new Date(Date.now() - 172800000).toISOString(), narrative: 'Grocery Store', txnType: 'DEBIT', amount: 56.20 } as any,
      { transactionId: 104, txnDate: new Date(Date.now() - 259200000).toISOString(), narrative: 'Electricity Bill', txnType: 'DEBIT', amount: 85.00 } as any,
      { transactionId: 105, txnDate: new Date(Date.now() - 345600000).toISOString(), narrative: 'Freelance Payment', txnType: 'CREDIT', amount: 1200.00 } as any
    ];
  }
}
