import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ColumnDef, FilterField } from '../../../../core/models';
import { InventoryService } from '../../services/inventory.service';
import { VehicleListDto } from '../../models/inventory.model';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-vehicle-list',
  templateUrl: './vehicle-list.component.html',
  styleUrls: ['./vehicle-list.component.scss'],
})
export class VehicleListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  isMobile = false;
  isExporting = false;
  useVirtualScroll = false;

  columns: ColumnDef[] = [
    { field: 'vin', header: 'VIN', sortable: true },
    { field: 'brand', header: 'Brand', sortable: true },
    { field: 'model', header: 'Model', sortable: true },
    { field: 'variant', header: 'Variant', sortable: true },
    { field: 'colour', header: 'Colour', sortable: false },
    { field: 'status', header: 'Status', pipe: 'stockStatus', sortable: true },
    { field: 'ageDays', header: 'Age', pipe: 'ageDate', sortable: true },
    { field: 'branchName', header: 'Branch', sortable: true },
    { field: 'actions', header: 'Actions', sortable: false },
  ];

  filterConfig: FilterField[] = [
    {
      field: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'IN_TRANSIT', label: 'In Transit' },
        { value: 'IN_STOCK', label: 'In Stock' },
        { value: 'PDI_PENDING', label: 'PDI Pending' },
        { value: 'PDI_PASSED', label: 'PDI Passed' },
        { value: 'AVAILABLE', label: 'Available' },
        { value: 'RESERVED', label: 'Reserved' },
        { value: 'SOLD', label: 'Sold' },
        { value: 'DELIVERED', label: 'Delivered' },
      ],
    },
    { field: 'brand', label: 'Brand', type: 'text' },
    { field: 'branchName', label: 'Branch', type: 'text' },
  ];

  apiUrl = '/api/inventory/vehicles/filter';

  constructor(
    private router: Router,
    private inventoryService: InventoryService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.breakpointObserver
      .observe(['(max-width: 768px)'])
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        this.isMobile = result.matches;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRowClick(row: VehicleListDto): void {
    this.router.navigate(['/inventory/vehicles', row.id]);
  }

  editVehicle(event: Event, vehicle: VehicleListDto): void {
    event.stopPropagation();
    this.router.navigate(['/inventory/vehicles', vehicle.id, 'edit']);
  }

  holdVehicle(event: Event, vehicle: VehicleListDto): void {
    event.stopPropagation();
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Hold Vehicle',
        message: `Are you sure you want to hold vehicle ${vehicle.vin}?`,
        confirmText: 'Hold',
        color: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.inventoryService.holdVehicle(vehicle.id).subscribe({
          next: () => {
            this.snackBar.open('Vehicle held successfully', 'Close', {
              duration: 3000,
              panelClass: 'success-snackbar',
            });
          },
          error: () => {
            this.snackBar.open('Failed to hold vehicle', 'Close', {
              duration: 3000,
              panelClass: 'error-snackbar',
            });
          },
        });
      }
    });
  }

  exportVehicles(): void {
    this.isExporting = true;
    this.inventoryService.exportVehicles().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'vehicles-export.csv';
        link.click();
        window.URL.revokeObjectURL(url);
        this.isExporting = false;
        this.snackBar.open('Export downloaded', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar',
        });
      },
      error: () => {
        this.isExporting = false;
        this.snackBar.open('Export failed', 'Close', {
          duration: 3000,
          panelClass: 'error-snackbar',
        });
      },
    });
  }

  toggleViewMode(): void {
    this.useVirtualScroll = !this.useVirtualScroll;
  }

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      IN_TRANSIT: 'status-transit',
      IN_STOCK: 'status-stock',
      PDI_PENDING: 'status-pdi-pending',
      PDI_PASSED: 'status-pdi-passed',
      PDI_FAILED: 'status-pdi-failed',
      AVAILABLE: 'status-available',
      RESERVED: 'status-reserved',
      SOLD: 'status-sold',
      DELIVERED: 'status-delivered',
    };
    return classMap[status] || '';
  }

  getAgeClass(ageDays: number): string {
    if (ageDays <= 30) return 'age-green';
    if (ageDays <= 60) return 'age-amber';
    if (ageDays <= 90) return 'age-orange';
    return 'age-red';
  }
}
