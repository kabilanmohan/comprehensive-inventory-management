import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ColumnDef, FilterField } from '../../../../core/models';

@Component({
  selector: 'app-grn-list',
  templateUrl: './grn-list.component.html',
  styleUrls: ['./grn-list.component.scss'],
})
export class GrnListComponent implements OnInit {
  columns: ColumnDef[] = [
    { field: 'grnNumber', header: 'GRN Number', sortable: true },
    { field: 'vehicleVin', header: 'Vehicle VIN', sortable: true },
    { field: 'arrivalDate', header: 'Arrival Date', sortable: true },
    { field: 'arrivalCondition', header: 'Condition', sortable: true },
    { field: 'createdBy', header: 'Created By', sortable: true },
    { field: 'createdAt', header: 'Created At', sortable: true },
  ];

  filterConfig: FilterField[] = [
    { field: 'grnNumber', label: 'GRN Number', type: 'text' },
    { field: 'vehicleVin', label: 'Vehicle VIN', type: 'text' },
    {
      field: 'arrivalCondition',
      label: 'Condition',
      type: 'select',
      options: [
        { value: 'GOOD', label: 'Good' },
        { value: 'DAMAGED', label: 'Damaged' },
        { value: 'MISSING_PARTS', label: 'Missing Parts' },
      ],
    },
  ];

  apiUrl = '/api/inventory/grn/filter';

  constructor(private router: Router) {}

  ngOnInit(): void {}

  onRowClick(row: any): void {
    this.router.navigate(['/inventory/vehicles', row.vehicleId]);
  }

  createGrn(): void {
    this.router.navigate(['/inventory/grn/new']);
  }
}
