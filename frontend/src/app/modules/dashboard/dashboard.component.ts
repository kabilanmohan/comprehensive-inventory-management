import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectCurrentUser } from '../../core/auth/store/auth.selectors';
import { User } from '../../core/models';
import { InventoryService } from '../inventory/services/inventory.service';
import { NotificationService } from '../../core/services/notification.service';
import { DashboardSummaryDto } from '../inventory/models/inventory.model';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p *ngIf="user$ | async as user">Welcome back, <strong>{{ user.username }}</strong></p>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card animate-fade-up stagger-1">
          <div class="kpi-icon-wrapper">
            <mat-icon>inventory_2</mat-icon>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Total Stock</span>
            <span class="kpi-value tabular">{{ dashboardData?.totalStock ?? '—' }}</span>
          </div>
          <span class="kpi-subtitle">Vehicles in inventory</span>
        </div>

        <div class="kpi-card animate-fade-up stagger-2">
          <div class="kpi-icon-wrapper success">
            <mat-icon>check_circle</mat-icon>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Available</span>
            <span class="kpi-value tabular success-text">{{ dashboardData?.available ?? '—' }}</span>
          </div>
          <span class="kpi-subtitle">Ready for sale</span>
        </div>

        <div class="kpi-card animate-fade-up stagger-3">
          <div class="kpi-icon-wrapper warning">
            <mat-icon>pause_circle</mat-icon>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">On Hold</span>
            <span class="kpi-value tabular warning-text">{{ dashboardData?.onHold ?? '—' }}</span>
          </div>
          <span class="kpi-subtitle">Reserved / booked</span>
        </div>

        <div class="kpi-card animate-fade-up stagger-4">
          <div class="kpi-icon-wrapper info">
            <mat-icon>notifications_active</mat-icon>
          </div>
          <div class="kpi-body">
            <span class="kpi-label">Notifications</span>
            <span class="kpi-value tabular">{{ unreadCount ?? '—' }}</span>
          </div>
          <span class="kpi-subtitle">Unread alerts</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1440px;
      margin: 0 auto;
    }

    .dashboard-header {
      margin-bottom: 28px;

      h1 {
        font-size: 24px;
        font-weight: 600;
        color: var(--dms-text-primary);
        letter-spacing: -0.015em;
        margin-bottom: 4px;
      }

      p {
        font-size: 14px;
        color: var(--dms-text-secondary);
        margin: 0;

        strong {
          color: var(--dms-text-primary);
          font-weight: 500;
        }
      }
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }

    .kpi-card {
      background: var(--dms-card);
      border: 1px solid var(--dms-card-border);
      border-radius: var(--dms-card-radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: var(--dms-card-shadow);
      transition: box-shadow 0.2s ease, transform 0.15s ease;
      min-height: 140px;

      &:hover {
        box-shadow: var(--dms-card-hover-shadow);
        transform: translateY(-2px);
      }
    }

    .kpi-icon-wrapper {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--dms-accent-light);
      color: var(--dms-accent);
      display: flex;
      align-items: center;
      justify-content: center;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      &.success {
        background: var(--dms-status-available-bg);
        color: var(--dms-status-available-dot);
      }

      &.warning {
        background: var(--dms-status-hold-bg);
        color: var(--dms-status-hold-dot);
      }

      &.info {
        background: var(--dms-status-booked-bg);
        color: var(--dms-status-booked-dot);
      }
    }

    .kpi-body {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .kpi-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--dms-text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .kpi-value {
      font-size: 28px;
      font-weight: 600;
      color: var(--dms-text-primary);
      line-height: 1.1;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      font-feature-settings: 'tnum' 1;
    }

    .success-text { color: var(--dms-success); }
    .warning-text { color: var(--dms-warning); }

    .kpi-subtitle {
      font-size: 12px;
      color: var(--dms-text-tertiary);
    }

    @media (max-width: 1200px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 480px) {
      .kpi-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class DashboardComponent implements OnInit {
  user$: Observable<User | null>;
  dashboardData: DashboardSummaryDto | null = null;
  unreadCount: number | null = null;

  constructor(
    private store: Store,
    private inventoryService: InventoryService,
    private notificationService: NotificationService
  ) {
    this.user$ = this.store.select(selectCurrentUser);
  }

  ngOnInit(): void {
    this.inventoryService.getDashboardSummary().subscribe({
      next: (res) => (this.dashboardData = res.data),
    });

    this.notificationService.unreadCount$.subscribe({
      next: (count) => (this.unreadCount = count),
    });
    this.notificationService.loadUnreadCount();
  }
}
