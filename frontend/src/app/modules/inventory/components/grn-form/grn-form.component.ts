import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, of } from 'rxjs';
import { debounceTime, switchMap, map, startWith, catchError } from 'rxjs/operators';
import { InventoryService } from '../../services/inventory.service';
import { VehicleListDto, ArrivalCondition } from '../../models/inventory.model';

@Component({
  selector: 'app-grn-form',
  templateUrl: './grn-form.component.html',
  styleUrls: ['./grn-form.component.scss'],
})
export class GrnFormComponent implements OnInit {
  grnForm!: FormGroup;
  isSubmitting = false;
  filteredVehicles$!: Observable<VehicleListDto[]>;

  conditions: { value: ArrivalCondition; label: string }[] = [
    { value: 'GOOD', label: 'Good' },
    { value: 'DAMAGED', label: 'Damaged' },
    { value: 'MISSING_PARTS', label: 'Missing Parts' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private inventoryService: InventoryService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.grnForm = this.fb.group({
      vehicleVin: ['', [Validators.required]],
      arrivalDate: ['', [Validators.required]],
      arrivalCondition: ['', [Validators.required]],
      remarks: ['', [Validators.maxLength(500)]],
    });

    this.filteredVehicles$ = this.grnForm.get('vehicleVin')!.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      switchMap((value) => {
        if (!value || value.length < 3) return of([]);
        return this.inventoryService.searchVehiclesByVin(value).pipe(
          map((res) => res.data),
          catchError(() => of([]))
        );
      })
    );
  }

  onSubmit(): void {
    if (this.grnForm.invalid) {
      this.grnForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.inventoryService.createGrn(this.grnForm.value).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.snackBar.open('GRN created successfully', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar',
        });
        this.router.navigate(['/inventory/grn']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.snackBar.open(err.error?.message || 'Failed to create GRN', 'Close', {
          duration: 3000,
          panelClass: 'error-snackbar',
        });
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/inventory/grn']);
  }
}
