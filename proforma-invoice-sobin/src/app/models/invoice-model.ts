export interface InvoiceHeader {
  invoiceNo: string;
  date: string;
  totalExpense: number;
}

export interface InvoiceDetail {
  item: string;
  qty: number;
  price: number;
  amount: number;
  allocatedExpense: number;
}

export interface InvoiceData {
  header: InvoiceHeader;
  details: InvoiceDetail[];
}

export interface InvoiceFormValue {
  docId: string;
  voucherName: string;
  vendorId: string;
  buyer: string;
  paymentTerm: string;
  shippingMethod: string;
  taxGroup: string;
  reference: string;
  reference2: string;
  currency: string;
  date: string;
  dueDate: string;
  vendorRef: string;
  subtotal: number;
  totalQuantity: number;
  tax: number;
  totalAmount: number;
  totalExpense: number;
  notes: string;
  details: DetailRow[];
}

export interface DetailRow {
  itemCode: string;
  description: string;
  unit: string;
  qty: number;
  price: number;
  amount: number;
  allocatedExpense: number;
}