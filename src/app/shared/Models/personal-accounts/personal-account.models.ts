export enum PersonalAccountEntryDirection {
  Given = 1,
  Received = 2,
}

export enum PersonalAccountPaymentMethod {
  Cash = 1,
  VodafoneCash = 2,
  BankTransfer = 3,
  InstaPay = 4,
}

export const VODAFONE_CASH_FEE_RATE = 0.01;

export const PAYMENT_METHOD_OPTIONS: ReadonlyArray<{
  value: PersonalAccountPaymentMethod;
  label: string;
  icon: string;
}> = [
  { value: PersonalAccountPaymentMethod.Cash, label: 'كاش', icon: '💵' },
  { value: PersonalAccountPaymentMethod.VodafoneCash, label: 'فودافون كاش', icon: '📱' },
  { value: PersonalAccountPaymentMethod.InstaPay, label: 'إنستاباى', icon: '⚡' },
  { value: PersonalAccountPaymentMethod.BankTransfer, label: 'تحويل بنكى', icon: '🏦' },
];

export function paymentMethodLabel(m: PersonalAccountPaymentMethod | null | undefined): string {
  if (m == null) return '';
  return PAYMENT_METHOD_OPTIONS.find(o => o.value === m)?.label ?? '';
}

export function paymentMethodIcon(m: PersonalAccountPaymentMethod | null | undefined): string {
  if (m == null) return '';
  return PAYMENT_METHOD_OPTIONS.find(o => o.value === m)?.icon ?? '';
}

export interface PersonalAccount {
  id: number;
  name: string;
  phoneNumber: string | null;
  notes: string | null;
  createdAt: string;
  totalGiven: number;
  totalReceived: number;
  entriesCount: number;
  balance: number;
}

export interface CreatePersonalAccountRequest {
  name: string;
  phoneNumber: string | null;
  notes: string | null;
}

export interface UpdatePersonalAccountRequest extends CreatePersonalAccountRequest {
  id: number;
}

export interface PersonalAccountEntry {
  id: number;
  personalAccountId: number;
  date: string;
  direction: PersonalAccountEntryDirection;
  amount: number;
  fee: number;
  netAmount: number;
  paymentMethod: PersonalAccountPaymentMethod | null;
  description: string | null;
  createdAt: string;
}

export interface CreatePersonalAccountEntryRequest {
  personalAccountId: number;
  date: string;
  direction: PersonalAccountEntryDirection;
  amount: number;
  description: string | null;
  paymentMethod: PersonalAccountPaymentMethod | null;
}

export interface UpdatePersonalAccountEntryRequest extends CreatePersonalAccountEntryRequest {
  id: number;
}

export interface PersonalAccountsSummary {
  accountsCount: number;
  totalGiven: number;
  totalReceived: number;
  netBalance: number;
}
