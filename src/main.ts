import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { registerLocaleData } from '@angular/common';
import localeArEg from '@angular/common/locales/ar-EG';
import localeArEgExtra from '@angular/common/locales/extra/ar-EG';
import { AppModule } from './app/app-module';

registerLocaleData(localeArEg, 'ar-EG', localeArEgExtra);

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch(err => console.error(err));
