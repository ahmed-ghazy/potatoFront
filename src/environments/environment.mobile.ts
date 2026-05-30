// Used by Angular builds bundled into Capacitor native apps (Android/iOS).
// Mobile apps load from capacitor://localhost (Android) or capacitor://localhost (iOS),
// so relative `/api` won't work — we must point at the deployed backend explicitly.
export const environment = {
  production: true,
  apiUrl: 'http://ahmedghazy-001-site1.ntempurl.com/api',
};
