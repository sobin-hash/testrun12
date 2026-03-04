import { Injectable } from '@angular/core';
import { InvoiceDetail } from '../models/invoice-model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {


  allocate(details: InvoiceDetail[], totalExpense: number,totalAmount: number): InvoiceDetail[] {

    if (totalAmount === 0) {
      return details.map(d => ({
        ...d,
        allocatedExpense: 0
      }));
    }

    return details.map(d => {
      const allocated =
        (d.amount / totalAmount) * totalExpense;

      return {
        ...d,
        allocatedExpense: Number(allocated.toFixed(2))
      };
    });
  }
}
