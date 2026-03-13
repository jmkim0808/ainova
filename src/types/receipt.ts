export interface ReceiptItem {
  name: string;
  quantity: number | null;
  price: number | null;
}

export interface ReceiptData {
  businessName: string | null;
  date: string | null;
  time: string | null;
  items: ReceiptItem[];
  subtotal: number | null;
  tax: number | null;
  total: number | null;
  paymentMethod: string | null;
  receiptNumber: string | null;
  address: string | null;
  phone: string | null;
}
