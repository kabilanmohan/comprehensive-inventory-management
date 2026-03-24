import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AdminService } from '../../services/admin.service';
import { CodeDto, CreateCodeRequest } from '../../models/admin.model';

@Component({
  selector: 'app-code-management',
  templateUrl: './code-management.component.html',
  styleUrls: ['./code-management.component.scss'],
})
export class CodeManagementComponent implements OnInit {
  displayedColumns = ['category', 'code', 'label', 'displayOrder', 'actions'];
  dataSource = new MatTableDataSource<CodeDto>([]);
  totalElements = 0;
  pageSize = 20;
  pageIndex = 0;
  isLoading = false;

  isDrawerOpen = false;
  isEditMode = false;
  editingCode: CodeDto | null = null;
  codeForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCodes();
  }

  initForm(): void {
    this.codeForm = this.fb.group({
      category: ['', [Validators.required, Validators.maxLength(50)]],
      code: ['', [Validators.required, Validators.maxLength(50)]],
      label: ['', [Validators.required, Validators.maxLength(100)]],
      displayOrder: [0, [Validators.required, Validators.min(0)]],
    });
  }

  loadCodes(): void {
    this.isLoading = true;
    this.adminService.getCodes(this.pageIndex, this.pageSize).subscribe({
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
    this.loadCodes();
  }

  openCreateDrawer(): void {
    this.isEditMode = false;
    this.editingCode = null;
    this.codeForm.reset({ displayOrder: 0, isActive: true });
    this.isDrawerOpen = true;
  }

  openEditDrawer(code: CodeDto): void {
    this.isEditMode = true;
    this.editingCode = code;
    this.codeForm.patchValue(code);
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    this.isDrawerOpen = false;
  }

  onSubmit(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const request: CreateCodeRequest = this.codeForm.value;

    if (this.isEditMode && this.editingCode) {
      this.adminService.updateCode(this.editingCode.id, request).subscribe({
        next: () => {
          this.snackBar.open('Code updated', 'Close', { duration: 3000 });
          this.closeDrawer();
          this.loadCodes();
          this.isSubmitting = false;
        },
        error: () => (this.isSubmitting = false),
      });
    } else {
      this.adminService.createCode(request).subscribe({
        next: () => {
          this.snackBar.open('Code created', 'Close', { duration: 3000 });
          this.closeDrawer();
          this.loadCodes();
          this.isSubmitting = false;
        },
        error: () => (this.isSubmitting = false),
      });
    }
  }

  deleteCode(code: CodeDto): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Code',
        message: `Delete code "${code.category} / ${code.code}"? This cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.adminService.deleteCode(code.id).subscribe({
          next: () => {
            this.snackBar.open('Code deleted', 'Close', { duration: 3000 });
            this.loadCodes();
          },
        });
      }
    });
  }
}
