import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { PersonalAccountsService } from '../personal-accounts.service';
import {
  CreatePersonalAccountRequest,
  PersonalAccount,
  PersonalAccountsSummary,
} from '../../../shared/Models/personal-accounts/personal-account.models';
import { EGYPT_PHONE_REGEX } from '../../../shared/Models/traders/trader.models';

function emptyForm(): CreatePersonalAccountRequest {
  return { name: '', phoneNumber: '', notes: '' };
}

@Component({
  selector: 'app-personal-accounts-list',
  standalone: false,
  templateUrl: './personal-accounts-list.html',
  styleUrls: ['./personal-accounts-list.css'],
})
export class PersonalAccountsList implements OnInit {
  private service = inject(PersonalAccountsService);
  private toastr = inject(ToastrService);

  accounts = signal<PersonalAccount[]>([]);
  loading = signal<boolean>(false);
  search = signal<string>('');

  summary = signal<PersonalAccountsSummary>({
    accountsCount: 0,
    totalGiven: 0,
    totalReceived: 0,
    netBalance: 0,
  });

  showModal = signal<boolean>(false);
  saving = signal<boolean>(false);
  editingId = signal<number | null>(null);
  deleteId = signal<number | null>(null);

  form = signal<CreatePersonalAccountRequest>(emptyForm());

  private searchInput$ = new Subject<string>();

  hasSearch = computed(() => !!this.search());

  ngOnInit(): void {
    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(s => {
        this.search.set(s);
        this.load();
      });
    this.load();
    this.loadSummary();
  }

  load(): void {
    this.loading.set(true);
    this.service.getAll(this.search()).subscribe({
      next: data => {
        // Backend's `balance` is a computed C# property and serializes; if missing recompute.
        const normalized = data.map(a => ({
          ...a,
          balance: a.balance ?? a.totalGiven - a.totalReceived,
        }));
        this.accounts.set(normalized);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadSummary(): void {
    this.service.summary().subscribe(s => this.summary.set(s));
  }

  onSearchInput(value: string): void { this.searchInput$.next(value); }

  resetSearch(): void {
    this.search.set('');
    this.load();
  }

  updateForm<K extends keyof CreatePersonalAccountRequest>(key: K, value: CreatePersonalAccountRequest[K]): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  openAdd(): void {
    this.form.set(emptyForm());
    this.editingId.set(null);
    this.showModal.set(true);
  }

  edit(a: PersonalAccount, ev?: Event): void {
    ev?.stopPropagation();
    this.form.set({
      name: a.name,
      phoneNumber: a.phoneNumber ?? '',
      notes: a.notes ?? '',
    });
    this.editingId.set(a.id);
    this.showModal.set(true);
  }

  cancel(): void {
    this.form.set(emptyForm());
    this.editingId.set(null);
    this.showModal.set(false);
    this.saving.set(false);
  }

  save(): void {
    const f = this.form();
    if (!f.name.trim()) {
      this.toastr.warning('من فضلك أدخل اسم الشخص');
      return;
    }
    const phone = (f.phoneNumber ?? '').trim();
    if (phone && !EGYPT_PHONE_REGEX.test(phone)) {
      this.toastr.warning('رقم التليفون يجب أن يكون رقم مصرى صحيح (مثال: 01012345678)');
      return;
    }

    this.saving.set(true);
    const payload: CreatePersonalAccountRequest = {
      name: f.name.trim(),
      phoneNumber: phone || null,
      notes: (f.notes ?? '').trim() || null,
    };

    const id = this.editingId();
    const obs = id !== null
      ? this.service.update(id, { ...payload, id })
      : this.service.create(payload);

    obs.subscribe({
      next: () => {
        this.toastr.success(id !== null ? 'تم تحديث الحساب' : 'تم إضافة الحساب');
        this.cancel();
        this.load();
        this.loadSummary();
      },
      error: err => {
        this.saving.set(false);
        const firstFieldError = err?.error?.errors ? Object.values(err.error.errors)[0] : null;
        const msg = err?.error?.message ?? (Array.isArray(firstFieldError) ? firstFieldError[0] : 'فشل الحفظ');
        this.toastr.error(msg);
      },
    });
  }

  askDelete(id: number, ev?: Event): void {
    ev?.stopPropagation();
    this.deleteId.set(id);
  }
  cancelDelete(): void { this.deleteId.set(null); }

  confirmDelete(): void {
    const id = this.deleteId();
    if (id === null) return;
    this.service.delete(id).subscribe({
      next: () => {
        this.toastr.success('تم حذف الحساب');
        this.deleteId.set(null);
        this.load();
        this.loadSummary();
      },
      error: err => {
        this.deleteId.set(null);
        this.toastr.error(err?.error?.message ?? 'فشل الحذف');
      },
    });
  }
}
