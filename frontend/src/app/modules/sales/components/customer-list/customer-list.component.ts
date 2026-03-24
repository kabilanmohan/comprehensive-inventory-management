import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SalesService } from '../../services/sales.service';
import { CustomerDto, CreateCustomerRequest, UpdateCustomerRequest } from '../../models/sales.model';
import { FilterRequest } from '../../../../core/models';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent implements OnInit {
  displayedColumns = ['name', 'mobile', 'email', 'branchName', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<CustomerDto>([]);
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;
  isLoading = false;

  isDrawerOpen = false;
  isEditMode = false;
  editingCustomer: CustomerDto | null = null;
  customerForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private salesService: SalesService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCustomers();
  }

  initForm(): void {
    this.customerForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      email: ['', [Validators.required, Validators.email]],
      dob: [null],
      occupation: [''],
      branchId: [null],
    });
  }

  loadCustomers(): void {
    this.isLoading = true;
    const filterRequest: FilterRequest = {
      filters: [],
      sorts: [],
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.salesService.getCustomers(filterRequest).subscribe({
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
    this.loadCustomers();
  }

  openCreateDrawer(): void {
    this.isEditMode = false;
    this.editingCustomer = null;
    this.customerForm.reset();
    this.customerForm.get('mobile')?.enable();
    this.isDrawerOpen = true;
  }

  openEditDrawer(customer: CustomerDto): void {
    this.isEditMode = true;
    this.editingCustomer = customer;
    this.customerForm.patchValue(customer);
    this.customerForm.get('mobile')?.disable();
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    this.isDrawerOpen = false;
  }

  onSubmit(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    if (this.isEditMode && this.editingCustomer) {
      const request: UpdateCustomerRequest = {
        name: this.customerForm.value.name,
        email: this.customerForm.value.email,
        dob: this.customerForm.value.dob,
        occupation: this.customerForm.value.occupation,
      };
      this.salesService.updateCustomer(this.editingCustomer.id, request).subscribe({
        next: () => {
          this.snackBar.open('Customer updated', 'Close', { duration: 3000 });
          this.closeDrawer();
          this.loadCustomers();
          this.isSubmitting = false;
        },
        error: () => (this.isSubmitting = false),
      });
    } else {
      const request: CreateCustomerRequest = this.customerForm.getRawValue();
      this.salesService.createCustomer(request).subscribe({
        next: () => {
          this.snackBar.open('Customer created', 'Close', { duration: 3000 });
          this.closeDrawer();
          this.loadCustomers();
          this.isSubmitting = false;
        },
        error: () => (this.isSubmitting = false),
      });
    }
  }

  deleteCustomer(customer: CustomerDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Customer',
        message: `Delete "${customer.name}"? This cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.salesService.deleteCustomer(customer.id).subscribe({
          next: () => {
            this.snackBar.open('Customer deleted', 'Close', { duration: 3000 });
            this.loadCustomers();
          },
        });
      }
    });
  }
}
