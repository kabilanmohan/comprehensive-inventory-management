import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SalesService } from '../../services/sales.service';
import { LeadDto, CreateLeadRequest, LeadStage } from '../../models/sales.model';
import { FilterRequest } from '../../../../core/models';

@Component({
  selector: 'app-lead-list',
  templateUrl: './lead-list.component.html',
  styleUrls: ['./lead-list.component.scss'],
})
export class LeadListComponent implements OnInit {
  displayedColumns = [
    'customerName', 'customerMobile', 'modelInterested', 'source',
    'stage', 'assignedToUsername', 'branchName', 'createdAt', 'actions'
  ];
  dataSource = new MatTableDataSource<LeadDto>([]);
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;
  isLoading = false;

  isDrawerOpen = false;
  leadForm!: FormGroup;
  isSubmitting = false;

  stages: LeadStage[] = ['NEW', 'CONTACTED', 'TEST_DRIVE', 'NEGOTIATION', 'WON', 'LOST'];

  constructor(
    private salesService: SalesService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadLeads();
  }

  initForm(): void {
    this.leadForm = this.fb.group({
      customerId: [null, Validators.required],
      modelInterested: ['', Validators.required],
      source: ['', Validators.required],
    });
  }

  loadLeads(): void {
    this.isLoading = true;
    const filterRequest: FilterRequest = {
      filters: [],
      sorts: [],
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.salesService.getLeads(filterRequest).subscribe({
      next: (res) => {
        this.dataSource.data = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
      },
      error: () => (this.isLoading = false),
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadLeads();
  }

  openCreateDrawer(): void {
    this.leadForm.reset();
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    this.isDrawerOpen = false;
  }

  onSubmit(): void {
    if (this.leadForm.invalid) {
      this.leadForm.markAllAsTouched();
      return;
    }
    this.isSubmitting = true;
    const request: CreateLeadRequest = this.leadForm.value;
    this.salesService.createLead(request).subscribe({
      next: () => {
        this.snackBar.open('Lead created', 'Close', { duration: 3000 });
        this.closeDrawer();
        this.loadLeads();
        this.isSubmitting = false;
      },
      error: () => (this.isSubmitting = false),
    });
  }

  transitionStage(lead: LeadDto, newStage: LeadStage): void {
    const message = newStage === 'LOST'
      ? `Mark lead for "${lead.customerName}" as LOST?`
      : `Move lead for "${lead.customerName}" to ${newStage}?`;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Transition Lead Stage',
        message,
        confirmText: 'Confirm',
        confirmColor: newStage === 'LOST' ? 'warn' : 'primary',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.transitionLeadStage(lead.id, { newStage }).subscribe({
          next: () => {
            this.snackBar.open(`Lead moved to ${newStage}`, 'Close', { duration: 3000 });
            this.loadLeads();
          },
        });
      }
    });
  }

  deleteLead(lead: LeadDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Lead',
        message: `Delete lead for "${lead.customerName}"? This cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.deleteLead(lead.id).subscribe({
          next: () => {
            this.snackBar.open('Lead deleted', 'Close', { duration: 3000 });
            this.loadLeads();
          },
        });
      }
    });
  }

  getNextStage(current: LeadStage): LeadStage | null {
    const flow: LeadStage[] = ['NEW', 'CONTACTED', 'TEST_DRIVE', 'NEGOTIATION', 'WON'];
    const idx = flow.indexOf(current);
    if (idx >= 0 && idx < flow.length - 1) return flow[idx + 1];
    return null;
  }

  getStageColor(stage: string): string {
    const map: Record<string, string> = {
      NEW: '#1976d2',
      CONTACTED: '#7b1fa2',
      TEST_DRIVE: '#e65100',
      NEGOTIATION: '#f57c00',
      WON: '#2e7d32',
      LOST: '#c62828',
    };
    return map[stage] || '#666';
  }
}
