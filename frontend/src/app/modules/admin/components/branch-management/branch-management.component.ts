import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { AdminService } from '../../services/admin.service';
import { BranchDto } from '../../models/admin.model';

@Component({
  selector: 'app-branch-management',
  templateUrl: './branch-management.component.html',
  styleUrls: ['./branch-management.component.scss'],
})
export class BranchManagementComponent implements OnInit {
  displayedColumns = ['code', 'name', 'region', 'gstin', 'status'];
  dataSource = new MatTableDataSource<BranchDto>([]);
  isLoading = false;

  constructor(
    private adminService: AdminService,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.loadBranches();
  }

  loadBranches(): void {
    this.isLoading = true;
    this.adminService.getBranches().subscribe({
      next: (res) => {
        this.dataSource.data = res.data;
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load branches', 'Close', { duration: 3000 });
        this.isLoading = false;
      },
    });
  }

  getStatusLabel(branch: any): string {
    return branch.isActive !== false ? 'Active' : 'Inactive';
  }

  getStatusColor(branch: any): string {
    return branch.isActive !== false ? 'primary' : 'accent';
  }
}
