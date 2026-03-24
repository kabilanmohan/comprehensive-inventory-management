import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { ColumnDef, FilterField, FilterCriteria, SortCriteria, FilterRequest, ApiResponse, PageResponse } from '../../../core/models';

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
})
export class DataTableComponent implements OnInit, OnChanges {
  @Input() columns: ColumnDef[] = [];
  @Input() filterConfig: FilterField[] = [];
  @Input() apiUrl: string = '';
  @Input() defaultSort: SortCriteria = { field: 'id', direction: 'DESC' };

  @Output() rowClick = new EventEmitter<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [];
  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;
  isLoading = false;
  isEmpty = false;

  private currentFilters: FilterCriteria[] = [];
  private currentSorts: SortCriteria[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.displayedColumns = this.columns.map((c) => c.field);
    this.currentSorts = [this.defaultSort];
    this.loadData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['apiUrl'] && !changes['apiUrl'].firstChange) {
      this.loadData();
    }
  }

  onFilterChange(filters: FilterCriteria[]): void {
    this.currentFilters = filters;
    this.pageIndex = 0;
    this.loadData();
  }

  onSortChange(sort: Sort): void {
    if (sort.direction) {
      this.currentSorts = [
        { field: sort.active, direction: sort.direction.toUpperCase() as 'ASC' | 'DESC' },
      ];
    } else {
      this.currentSorts = [this.defaultSort];
    }
    this.loadData();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onRowClicked(row: any): void {
    this.rowClick.emit(row);
  }

  loadData(): void {
    if (!this.apiUrl) return;

    this.isLoading = true;
    const request: FilterRequest = {
      filters: this.currentFilters,
      sorts: this.currentSorts,
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.http
      .post<ApiResponse<PageResponse<any>>>(this.apiUrl, request)
      .subscribe({
        next: (response) => {
          this.dataSource.data = response.data.content;
          this.totalElements = response.data.totalElements;
          this.isEmpty = response.data.content.length === 0;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.isEmpty = true;
        },
      });
  }
}
