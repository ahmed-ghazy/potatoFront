import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../../core/config/config';
import {
  CreatePersonalAccountEntryRequest,
  CreatePersonalAccountRequest,
  PersonalAccount,
  PersonalAccountEntry,
  PersonalAccountsSummary,
  UpdatePersonalAccountEntryRequest,
  UpdatePersonalAccountRequest,
} from '../../shared/Models/personal-accounts/personal-account.models';

@Injectable({ providedIn: 'root' })
export class PersonalAccountsService {
  private http = inject(HttpClient);
  private url = `${APP_CONFIG.apiUrl}/PersonalAccounts`;

  getAll(search?: string): Observable<PersonalAccount[]> {
    let params = new HttpParams();
    if (search?.trim()) params = params.set('search', search.trim());
    return this.http.get<PersonalAccount[]>(this.url, { params });
  }

  get(id: number): Observable<PersonalAccount> {
    return this.http.get<PersonalAccount>(`${this.url}/${id}`);
  }

  create(req: CreatePersonalAccountRequest): Observable<PersonalAccount> {
    return this.http.post<PersonalAccount>(this.url, req);
  }

  update(id: number, req: UpdatePersonalAccountRequest): Observable<PersonalAccount> {
    return this.http.put<PersonalAccount>(`${this.url}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  summary(): Observable<PersonalAccountsSummary> {
    return this.http.get<PersonalAccountsSummary>(`${this.url}/summary`);
  }

  // Entries
  getEntries(accountId: number): Observable<PersonalAccountEntry[]> {
    return this.http.get<PersonalAccountEntry[]>(`${this.url}/${accountId}/entries`);
  }

  addEntry(accountId: number, req: CreatePersonalAccountEntryRequest): Observable<PersonalAccountEntry> {
    return this.http.post<PersonalAccountEntry>(`${this.url}/${accountId}/entries`, req);
  }

  updateEntry(accountId: number, entryId: number, req: UpdatePersonalAccountEntryRequest): Observable<PersonalAccountEntry> {
    return this.http.put<PersonalAccountEntry>(`${this.url}/${accountId}/entries/${entryId}`, req);
  }

  deleteEntry(accountId: number, entryId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${accountId}/entries/${entryId}`);
  }
}
