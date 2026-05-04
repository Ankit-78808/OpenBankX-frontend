import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountService } from '../../core/services/account.service';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { AccountRef } from '../../core/models/models';

@Component({
  selector: 'app-initiate-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './initiate-payment.component.html',
  styleUrl: './initiate-payment.component.css'
})
export class InitiatePaymentComponent implements OnInit {
  accounts: AccountRef[] = [];
  selectedAccountId: number | null = null;
  payeeAccount: string = '';
  amount: number | null = null;
  narrative: string = '';
  
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private accountService: AccountService,
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    this.accountService.getAccounts(userId).subscribe({
      next: (accs) => {
        this.accounts = accs || [];
        if (this.accounts.length === 0) {
          this.loadSampleAccounts();
        }
      },
      error: () => {
        this.loadSampleAccounts();
      }
    });
  }

  private loadSampleAccounts(): void {
    this.accounts = [
      { accountId: 1, accountNumberMasked: '****1234', type: 'SAVINGS', currency: 'GBP', status: 'ACTIVE' } as any,
      { accountId: 2, accountNumberMasked: '****5678', type: 'CHECKING', currency: 'GBP', status: 'ACTIVE' } as any
    ];
  }

  submitPayment(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.selectedAccountId || !this.payeeAccount || !this.amount || this.amount <= 0) {
      this.errorMessage = 'Please fill all required fields correctly.';
      return;
    }

    this.isSubmitting = true;

    // Simulate TPP App ID for PISP (normally this comes from an OAuth token)
    const tppAppId = 1; 

    this.paymentService.initiatePayment({
      tppApp: { tppAppId } as any,
      debtorAccountRef: this.selectedAccountId.toString(),
      creditorAccountRef: this.payeeAccount,
      amount: this.amount,
      currency: 'GBP',
      status: 'EXECUTED' // Simulate immediate execution for demo
    }).subscribe({
      next: () => {
        this.successMessage = 'Payment executed successfully!';
        setTimeout(() => this.router.navigate(['/customer/accounts']), 1500);
      },
      error: () => {
        this.errorMessage = 'Failed to execute payment. Ensure the backend is running.';
        this.isSubmitting = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/customer/accounts']);
  }
}
