import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SalesService } from '../../services/sales.service';
import { BookingDto, CreateBookingRequest } from '../../models/sales.model';
import { FilterRequest } from '../../../../core/models';

@Component({
  selector: 'app-booking-list',
  templateUrl: './booking-list.component.html',
  styleUrls: ['./booking-list.component.scss'],
})
export class BookingListComponent implements OnInit {
  displayedColumns = [
    'customerName', 'vehicleVin', 'vehicleModel', 'tokenAmount',
    'bookingDate', 'expectedDelivery', 'status', 'actions'
  ];
  dataSource = new MatTableDataSource<BookingDto>([]);
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;
  isLoading = false;

  isDrawerOpen = false;
  bookingForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private salesService: SalesService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadBookings();
  }

  initForm(): void {
    this.bookingForm = this.fb.group({
      leadId: [null, Validators.required],
      vehicleId: [null, Validators.required],
      tokenAmount: [null, [Validators.required, Validators.min(0)]],
      expectedDelivery: [null, Validators.required],
    });
  }

  loadBookings(): void {
    this.isLoading = true;
    const filterRequest: FilterRequest = {
      filters: [],
      sorts: [],
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.salesService.getBookings(filterRequest).subscribe({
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
    this.loadBookings();
  }

  openCreateDrawer(): void {
    this.bookingForm.reset();
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    this.isDrawerOpen = false;
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }
    this.isSubmitting = true;
    const val = this.bookingForm.value;
    const request: CreateBookingRequest = {
      leadId: val.leadId,
      vehicleId: val.vehicleId,
      tokenAmount: val.tokenAmount,
      expectedDelivery: val.expectedDelivery instanceof Date
        ? val.expectedDelivery.toISOString().slice(0, 10)
        : val.expectedDelivery,
    };
    this.salesService.createBooking(request).subscribe({
      next: () => {
        this.snackBar.open('Booking created — vehicle is now on HOLD', 'Close', { duration: 3000 });
        this.closeDrawer();
        this.loadBookings();
        this.isSubmitting = false;
      },
      error: () => (this.isSubmitting = false),
    });
  }

  cancelBooking(booking: BookingDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Cancel Booking',
        message: `Cancel booking #${booking.id} for "${booking.customerName}"? The vehicle hold will be released.`,
        confirmText: 'Cancel Booking',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.cancelBooking(booking.id).subscribe({
          next: () => {
            this.snackBar.open('Booking cancelled', 'Close', { duration: 3000 });
            this.loadBookings();
          },
        });
      }
    });
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: '#1976d2',
      CANCELLED: '#c62828',
      DELIVERED: '#2e7d32',
    };
    return map[status] || '#666';
  }

  formatCurrency(value: number): string {
    return '₹' + (value ?? 0).toLocaleString('en-IN');
  }
}
