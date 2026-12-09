export type PaymentStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'in_process'
  | 'cancelled'
  | 'refunded';

export type Costume = {
  id: string;
  name: string;
  description: string;
  category: string;
  art: string;
  image: string;
  rentalPrice: number;
  units: number;
  details: string[];
  active: boolean;
  featured: boolean;
  salePrice: number;
  createdAt: string;
};

export type CostumeInput = Omit<Costume, 'id' | 'createdAt'>;

export type Reservation = {
  id: string;
  code: string;
  costumeId: string;
  costumeName: string;
  customerName: string;
  email: string;
  phone: string;
  notes: string;
  kind: 'rental' | 'sale';
  channel: 'online' | 'in_person';
  paymentMethod: 'mercadopago' | 'cash' | 'transfer';
  startDate: string;
  endDate: string;
  days: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentId: string;
  preferenceId: string;
  paymentDetail: string;
  attention: boolean;
  createdAt: string;
  updatedAt: string;
  paidAt: string;
};

export type Promo = {
  id: string;
  name: string;
  active: boolean;
  startWeekday: number;
  endWeekday: number;
  chargeDays: number;
  createdAt: string;
};

export type ShopSettings = {
  transferAlias: string;
  transferDiscount: number;
};

export type Store = {
  costumes: Costume[];
  reservations: Reservation[];
  promos: Promo[];
  settings: ShopSettings;
  seq: number;
};

export type MpPayment = {
  id?: number | string;
  status?: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
};

export type Quote = {
  ok: boolean;
  available: boolean;
  days: number;
  calendarDays: number;
  total: number;
  message: string;
  promoName: string;
};
