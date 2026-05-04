import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonitoringService } from '../../core/services/monitoring.service';

@Component({
  selector: 'app-api-health',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-content">
      <div class="page-header"><div><h1><i class="fas fa-heartbeat"></i> API Health Monitor</h1>
        <p class="page-subtitle">Real-time system health and performance metrics</p></div>
        <span class="badge badge-active"><i class="fas fa-circle" style="font-size:0.5rem"></i> Live</span>
      </div>

      <div class="grid-4 mb-20">
        <div *ngFor="let metric of metrics" class="stat-card">
          <div class="stat-icon" [ngStyle]="{ 'background': metric.gradient }">
            <i [class]="metric.icon"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ metric.value }}</div>
            <div class="stat-label">{{ metric.label }}</div>
          </div>
        </div>
      </div>

      <!-- Gauges -->
      <div class="grid-3">
        <div *ngFor="let gauge of gauges" class="glass-card">
          <div class="flex items-center justify-between mb-12">
            <h4>{{ gauge.label }}</h4>
            <span class="badge" [ngClass]="gauge.status === 'Healthy' ? 'badge-active' : gauge.status === 'Warning' ? 'badge-pending' : 'badge-revoked'">
              {{ gauge.status }}
            </span>
          </div>
          <div class="gauge-bar">
            <div class="gauge-fill" [ngStyle]="{ 'width': gauge.percent + '%', 'background': gauge.color }"></div>
          </div>
          <div class="flex items-center justify-between mt-8">
            <span class="text-sm text-muted">{{ gauge.current }}</span>
            <span class="text-sm text-muted">{{ gauge.max }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './api-health.component.css'
})
export class ApiHealthComponent implements OnInit {
  metrics = [
    { label: 'Requests/sec', value: '247', icon: 'fas fa-bolt', gradient: 'linear-gradient(135deg,#667eea,#764ba2)' },
    { label: 'P95 Latency', value: '210ms', icon: 'fas fa-clock', gradient: 'linear-gradient(135deg,#10b981,#059669)' },
    { label: 'Error Rate', value: '0.24%', icon: 'fas fa-bug', gradient: 'linear-gradient(135deg,#ef4444,#dc2626)' },
    { label: 'Throttled', value: '3', icon: 'fas fa-hand-paper', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)' }
  ];

  gauges = [
    { label: 'CPU Usage', percent: 42, current: '42%', max: '100%', color: '#10b981', status: 'Healthy' },
    { label: 'Memory', percent: 67, current: '67%', max: '100%', color: '#f59e0b', status: 'Warning' },
    { label: 'API Uptime', percent: 99.9, current: '99.9%', max: '100%', color: '#667eea', status: 'Healthy' }
  ];

  constructor(private monitoringService: MonitoringService) {}

  ngOnInit(): void {
    this.monitoringService.getReports().subscribe({
      next: (reports) => {
        if (reports && reports.length > 0) {
          try {
            const m = JSON.parse(reports[0].metrics);
            if (m.Calls) this.metrics[0].value = m.Calls;
            if (m.LatencyP95) this.metrics[1].value = m.LatencyP95 + 'ms';
          } catch {}
        }
      },
      error: () => {
        // Fallback is just leaving the static mock values already in metrics
      }
    });
  }
}
