import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PersonalAccountsService } from '../personal-accounts.service';
import {
  CreatePersonalAccountEntryRequest,
  PAYMENT_METHOD_OPTIONS,
  PersonalAccount,
  PersonalAccountEntry,
  PersonalAccountEntryDirection,
  PersonalAccountPaymentMethod,
  VODAFONE_CASH_FEE_RATE,
  paymentMethodIcon,
  paymentMethodLabel,
} from '../../../shared/Models/personal-accounts/personal-account.models';
import { todayLocal, toDateInputValue } from '../../../shared/utils/date.utils';

function emptyForm(accountId: number, direction: PersonalAccountEntryDirection): CreatePersonalAccountEntryRequest {
  return {
    personalAccountId: accountId,
    date: todayLocal(),
    direction,
    amount: 0,
    description: '',
    paymentMethod: direction === PersonalAccountEntryDirection.Received
      ? PersonalAccountPaymentMethod.Cash
      : null,
  };
}

@Component({
  selector: 'app-personal-account-detail',
  standalone: false,
  templateUrl: './personal-account-detail.html',
  styleUrls: ['./personal-account-detail.css'],
})
export class PersonalAccountDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PersonalAccountsService);
  private toastr = inject(ToastrService);

  readonly Direction = PersonalAccountEntryDirection;
  readonly PaymentMethod = PersonalAccountPaymentMethod;
  readonly paymentMethods = PAYMENT_METHOD_OPTIONS;
  readonly paymentMethodLabel = paymentMethodLabel;
  readonly paymentMethodIcon = paymentMethodIcon;

  accountId = signal<number>(0);
  account = signal<PersonalAccount | null>(null);
  entries = signal<PersonalAccountEntry[]>([]);
  loading = signal<boolean>(false);

  showModal = signal<boolean>(false);
  saving = signal<boolean>(false);
  editingId = signal<number | null>(null);
  deleteId = signal<number | null>(null);

  form = signal<CreatePersonalAccountEntryRequest>(emptyForm(0, PersonalAccountEntryDirection.Given));

  readonly totalGiven = computed(() => this.account()?.totalGiven ?? 0);
  readonly totalReceived = computed(() => this.account()?.totalReceived ?? 0);
  readonly balance = computed(() => this.totalGiven() - this.totalReceived());

  readonly givenEntries = computed(() =>
    this.entries().filter(e => e.direction === PersonalAccountEntryDirection.Given));
  readonly receivedEntries = computed(() =>
    this.entries().filter(e => e.direction === PersonalAccountEntryDirection.Received));

  /** Live fee preview shown in the modal for Vodafone Cash received entries. */
  readonly formFee = computed(() => {
    const f = this.form();
    if (f.direction !== PersonalAccountEntryDirection.Received) return 0;
    if (f.paymentMethod !== PersonalAccountPaymentMethod.VodafoneCash) return 0;
    return Math.round((f.amount || 0) * VODAFONE_CASH_FEE_RATE * 100) / 100;
  });
  readonly formNetAmount = computed(() => (this.form().amount || 0) - this.formFee());

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? +idParam : 0;
    if (!id) {
      this.router.navigate(['/features/personal-accounts']);
      return;
    }
    this.accountId.set(id);
    this.form.set(emptyForm(id, PersonalAccountEntryDirection.Given));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.get(this.accountId()).subscribe({
      next: a => this.account.set(a),
      error: () => this.router.navigate(['/features/personal-accounts']),
    });
    this.service.getEntries(this.accountId()).subscribe({
      next: list => {
        // Backend's NetAmount is a computed C# property; recompute defensively if missing.
        const normalized = list.map(e => ({
          ...e,
          netAmount: e.netAmount ?? e.amount - (e.fee ?? 0),
        }));
        this.entries.set(normalized);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  updateForm<K extends keyof CreatePersonalAccountEntryRequest>(key: K, value: CreatePersonalAccountEntryRequest[K]): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  setDirection(direction: PersonalAccountEntryDirection): void {
    this.form.update(f => ({
      ...f,
      direction,
      // Ensure payment method matches the new direction
      paymentMethod: direction === PersonalAccountEntryDirection.Received
        ? (f.paymentMethod ?? PersonalAccountPaymentMethod.Cash)
        : null,
    }));
  }

  openAdd(direction: PersonalAccountEntryDirection): void {
    this.form.set(emptyForm(this.accountId(), direction));
    this.editingId.set(null);
    this.showModal.set(true);
  }

  edit(e: PersonalAccountEntry): void {
    this.form.set({
      personalAccountId: this.accountId(),
      date: toDateInputValue(e.date),
      direction: e.direction,
      amount: e.amount,
      description: e.description ?? '',
      paymentMethod: e.direction === PersonalAccountEntryDirection.Received
        ? (e.paymentMethod ?? PersonalAccountPaymentMethod.Cash)
        : null,
    });
    this.editingId.set(e.id);
    this.showModal.set(true);
  }

  cancel(): void {
    this.form.set(emptyForm(this.accountId(), PersonalAccountEntryDirection.Given));
    this.editingId.set(null);
    this.showModal.set(false);
    this.saving.set(false);
  }

  save(): void {
    const f = this.form();
    if (!f.amount || f.amount <= 0) {
      this.toastr.warning('من فضلك أدخل مبلغ صحيح أكبر من صفر');
      return;
    }
    if (f.direction === PersonalAccountEntryDirection.Received && !f.paymentMethod) {
      this.toastr.warning('من فضلك اختر نوع الاستلام');
      return;
    }

    this.saving.set(true);
    const payload: CreatePersonalAccountEntryRequest = {
      ...f,
      description: (f.description ?? '').trim() || null,
      paymentMethod: f.direction === PersonalAccountEntryDirection.Received ? f.paymentMethod : null,
    };

    const id = this.editingId();
    const obs = id !== null
      ? this.service.updateEntry(this.accountId(), id, { ...payload, id })
      : this.service.addEntry(this.accountId(), payload);

    obs.subscribe({
      next: () => {
        this.toastr.success(id !== null ? 'تم تحديث الحركة' : 'تم إضافة الحركة');
        this.cancel();
        this.load();
      },
      error: err => {
        this.saving.set(false);
        this.toastr.error(err?.error?.message ?? 'فشل الحفظ');
      },
    });
  }

  askDelete(id: number): void { this.deleteId.set(id); }
  cancelDelete(): void { this.deleteId.set(null); }

  confirmDelete(): void {
    const id = this.deleteId();
    if (id === null) return;
    this.service.deleteEntry(this.accountId(), id).subscribe({
      next: () => {
        this.toastr.success('تم حذف الحركة');
        this.deleteId.set(null);
        this.load();
      },
      error: err => {
        this.deleteId.set(null);
        this.toastr.error(err?.error?.message ?? 'فشل الحذف');
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/features/personal-accounts']);
  }
}
