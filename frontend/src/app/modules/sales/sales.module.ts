import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';

import { SalesComponent } from './sales.component';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { LeadListComponent } from './components/lead-list/lead-list.component';
import { QuotationListComponent } from './components/quotation-list/quotation-list.component';
import { BookingListComponent } from './components/booking-list/booking-list.component';

const routes: Routes = [
  {
    path: '',
    component: SalesComponent,
    children: [
      { path: '', redirectTo: 'customers', pathMatch: 'full' },
      { path: 'customers', component: CustomerListComponent },
      { path: 'leads', component: LeadListComponent },
      { path: 'quotations', component: QuotationListComponent },
      { path: 'bookings', component: BookingListComponent },
    ],
  },
];

@NgModule({
  declarations: [
    SalesComponent,
    CustomerListComponent,
    LeadListComponent,
    QuotationListComponent,
    BookingListComponent,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class SalesModule {}
