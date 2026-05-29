import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared-module';
import { PersonalAccountsRoutingModule } from './personal-accounts-routing-module';
import { PersonalAccountsList } from './personal-accounts-list/personal-accounts-list';
import { PersonalAccountDetail } from './personal-account-detail/personal-account-detail';

@NgModule({
  declarations: [PersonalAccountsList, PersonalAccountDetail],
  imports: [SharedModule, PersonalAccountsRoutingModule],
})
export class PersonalAccountsModule {}
