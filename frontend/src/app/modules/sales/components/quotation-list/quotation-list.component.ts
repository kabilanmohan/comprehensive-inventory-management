import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SalesService } from '../../services/sales.service';
import { QuotationDto, CreateQuotationRequest } from '../../models/sales.model';
import { FilterRequest } from '../../../../core/models';

@Component({
  selector: 'app-quotation-list',
  templateUrl: './quotation-list.component.html',
  styleUrls: ['./quotation-list.component.scss'],
})
export class QuotationListComponent implements OnInit {
  displayedColumns = [
    'customerName', 'modelInterested', 'listPrice', 'discountPercent',
    'finalPrice', 'status', 'validUntil', 'createdAt', 'actions'
  ];
  dataSource = new MatTableDataSource<QuotationDto>([]);
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;
  isLoading = false;

  isDrawerOpen = false;
  quotationForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private salesService: SalesService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadQuotations();
  }

  initForm(): void {
    this.quotationForm = this.fb.group({
      leadId: [null, Validators.required],
      listPrice: [null, [Validators.required, Validators.min(0)]],
      discountPercent: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      validUntil: [null, Validators.required],
    });
  }

  loadQuotations(): void {
    this.isLoading = true;
    const filterRequest: FilterRequest = {
      filters: [],
      sorts: [],
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.salesService.getQuotations(filterRequest).subscribe({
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
    this.loadQuotations();
  }

  openCreateDrawer(): void {
    this.quotationForm.reset({ discountPercent: 0 });
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    this.isDrawerOpen = false;
  }

  onSubmit(): void {
    if (this.quotationForm.invalid) {
      this.quotationForm.markAllAsTouched();
      return;
    }
    this.isSubmitting = true;
    const val = this.quotationForm.value;
    const request: CreateQuotationRequest = {
      leadId: val.leadId,
      listPrice: val.listPrice,
      discountPercent: val.discountPercent,
      validUntil: val.validUntil instanceof Date
        ? val.validUntil.toISOString().slice(0, 10)
        : val.validUntil,
    };
    this.salesService.createQuotation(request).subscribe({
      next: () => {
        this.snackBar.open('Quotation created', 'Close', { duration: 3000 });
        this.closeDrawer();
        this.loadQuotations();
        this.isSubmitting = false;
      },
      error: () => (this.isSubmitting = false),
    });
  }

  approveQuotation(quotation: QuotationDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Approve Quotation',
        message: `Approve quotation #${quotation.id} for "${quotation.customerName}"?`,
        confirmText: 'Approve',
        confirmColor: 'primary',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.decideQuotation(quotation.id, {
          decision: 'APPROVED',
          remarks: 'Approved via dashboard',
        }).subscribe({
          next: () => {
            this.snackBar.open('Quotation approved', 'Close', { duration: 3000 });
            this.loadQuotations();
          },
        });
      }
    });
  }

  rejectQuotation(quotation: QuotationDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Reject Quotation',
        message: `Reject quotation #${quotation.id} for "${quotation.customerName}"?`,
        confirmText: 'Reject',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.decideQuotation(quotation.id, {
          decision: 'REJECTED',
          remarks: 'Rejected via dashboard',
        }).subscribe({
          next: () => {
            this.snackBar.open('Quotation rejected', 'Close', { duration: 3000 });
            this.loadQuotations();
          },
        });
      }
    });
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      DRAFT: '#616161',
      PENDING_APPROVAL: '#f57c00',
      APPROVED: '#2e7d32',
      REJECTED: '#c62828',
    };
    return map[status] || '#666';
  }

  formatCurrency(value: number): string {
    return '₹' + (value ?? 0).toLocaleString('en-IN');
  }
}
