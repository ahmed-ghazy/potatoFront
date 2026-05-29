import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PersonalAccountsList } from './personal-accounts-list/personal-accounts-list';
import { PersonalAccountDetail } from './personal-account-detail/personal-account-detail';

const routes: Routes = [
  { path: '', component: PersonalAccountsList },
  { path: ':id', component: PersonalAccountDetail },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PersonalAccountsRoutingModule {}
