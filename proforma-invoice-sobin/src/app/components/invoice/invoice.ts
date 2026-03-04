import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InvoiceService } from '../../services/invoice-service';
import { DROPDOWN_OPTIONS } from '../../models/dropdown-options';
import { merge } from 'rxjs';
import { DetailRow } from '../../models/invoice-model';
import { Numberonly } from '../../directive/numberonly';

@Component({
  selector: 'app-invoice',
  imports: [ReactiveFormsModule, CommonModule,Numberonly],
  templateUrl: './invoice.html',
  styleUrl: './invoice.scss',
})
export class Invoice implements OnInit {
  private fb = inject(FormBuilder);
  private invoiceService = inject(InvoiceService);
  private destroyRef = inject(DestroyRef);

  invoiceForm!: FormGroup;
  dropdownOptions = DROPDOWN_OPTIONS;

  constructor() { }

  ngOnInit(): void {
    this.initializeForm();
    this.addRow();
    this.watchChanges();
  }

  private initializeForm(): void {
    this.invoiceForm = this.fb.group({
      // Header
      docId: ['IMP001'],
      voucherName: ['IMP00001'],
      vendorId: [''],
      buyer: [''],
      paymentTerm: [''],
      shippingMethod: [''],
      taxGroup: [''],
      reference: [''],
      reference2: [''],
      currency: ['AED'],
      date: [new Date().toISOString().substring(0, 10)],
      dueDate: [new Date().toISOString().substring(0, 10)],
      vendorRef: [''],

      // Footer
      subtotal: [{ value: 0, disabled: true }],
      totalQuantity: [{ value: 0, disabled: true }],
      tax: [0],
      totalAmount: [{ value: 0, disabled: true }],
      totalExpense: [null],

      // Notes
      notes: [''],
      // formarray 
      details: this.fb.array([])
    });
  }

  get details(): FormArray {
    return this.invoiceForm.get('details') as FormArray;
  }

  addRow(): void {
    const row = this.fb.group({
      itemCode: ['ITEM001'],
      description: ['Default Item'],
      unit: ['BAG'],
      qty: [null, [Validators.min(0)]],
      price: [null, [Validators.min(0)]],
      amount: [{ value: 0, disabled: true }],
      allocatedExpense: [{ value: 0, disabled: true }]
    });

    this.details.push(row);
    this.watchRowChanges(row);

  }

  removeRow(index: number): void {
    this.details.removeAt(index);
    this.recalculate();
  }

  // total expense value change
  private watchChanges(): void {
    this.invoiceForm.get('totalExpense')!.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.recalculate());
  }
  // qty and price valuechnage 
  private watchRowChanges(row: FormGroup): void {
    merge(
      row.get('qty')!.valueChanges,
      row.get('price')!.valueChanges
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.recalculate());
  }

  private recalculate(): void {
    let subtotal = 0;
    let totalQuantity = 0;

    const detailData = this.details.controls.map(ctrl => {
      const qty = Number(ctrl.get('qty')?.value) || 0;
      const price = Number(ctrl.get('price')?.value) || 0;
      const amount = qty * price;

      subtotal += amount;
      totalQuantity += qty;

      ctrl.get('amount')?.setValue(amount, { emitEvent: false });

      return { ...ctrl.value, amount, allocatedExpense: 0 };
    });

    const totalAmount = subtotal;
    const totalExpense = Number(this.invoiceForm.get('totalExpense')?.value) || 0;

    const allocated = this.invoiceService.allocate(detailData, totalExpense, totalAmount);
    allocated.forEach((row, i) => {
      this.details.at(i)
        .get('allocatedExpense')
        ?.setValue(row.allocatedExpense, { emitEvent: false });
    });

    this.invoiceForm.patchValue(
      { subtotal, totalQuantity, totalAmount },
      { emitEvent: false }
    );
  }

  save(): void {
    const raw = this.invoiceForm.getRawValue();

    const output = {
      headerInformation: {
        docId: raw.docId,
        voucherName: raw.voucherName,
        vendorId: raw.vendorId,
        buyer: raw.buyer,
        paymentTerm: raw.paymentTerm,
        shippingMethod: raw.shippingMethod,
        taxGroup: raw.taxGroup,
        date: raw.date,
        dueDate: raw.dueDate,
        currency: raw.currency,
        notes: raw.notes,
        subtotal: raw.subtotal,
        totalQuantity: raw.totalQuantity,
        tax: raw.tax,
        totalAmount: raw.totalAmount,
        totalExpense: raw.totalExpense,
      },
      itemDetailInformation: raw.details.map((item: DetailRow) => ({
        itemCode: item.itemCode,
        description: item.description,
        unit: item.unit,
        qty: item.qty,
        price: item.price,
        amount: item.amount,
        allocatedExpense: item.allocatedExpense,
      })),
    };

    console.log(output);
    // alert(JSON.stringify(output, null, 2));
    alert('Invoice data has been logged to the console.');


  }

  clear(): void {
    this.initializeForm();
    this.addRow();
    this.watchChanges();
  }
}