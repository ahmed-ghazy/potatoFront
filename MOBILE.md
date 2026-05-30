# Mobile builds (Capacitor)

The Angular web app is wrapped with [Capacitor](https://capacitorjs.com/) so it
can ship as native Android (APK/AAB) and iOS (IPA) apps. Both platforms point
at the deployed backend at `http://ahmedghazy-001-site1.ntempurl.com/api`.

## Project layout

| Path | Purpose |
|---|---|
| `capacitor.config.ts` | Capacitor settings (app id, name, webDir) |
| `src/environments/environment.mobile.ts` | API URL used by mobile builds |
| `dist/potato-accounting/browser/` | Built web assets that get bundled into the native app |
| `android/` | Native Android project — open in Android Studio |
| `ios/` | Native iOS project — open in Xcode (requires macOS) |

## npm scripts

```bash
npm run build:mobile    # ng build --configuration mobile (uses environment.mobile.ts)
npm run sync:mobile     # build:mobile + npx cap sync (copies bundle into native projects)
npm run open:android    # sync + open Android Studio
npm run open:ios        # sync + open Xcode (macOS only)
```

## Android — building locally (Windows works)

1. Install [Android Studio](https://developer.android.com/studio) (already in
   progress via `winget install Google.AndroidStudio`).
2. Open it once and let it install the Android SDK + accept licenses.
3. From `frontend/`:
   ```bash
   npm run open:android
   ```
4. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   The APK lands in `android/app/build/outputs/apk/debug/app-debug.apk`.

To install on a phone: enable Developer Mode + USB debugging, plug in, and run
**Run ▶** in Android Studio.

For a signed release APK/AAB you'll need a keystore — see
[Capacitor's Android deploy guide](https://capacitorjs.com/docs/android/deploying-to-google-play).

## iOS — requires macOS

Apple's toolchain only runs on macOS. Three realistic options:

### Option A: GitHub Actions (recommended for Windows-only devs)

A workflow is set up in [`.github/workflows/ios-build.yml`](../.github/workflows/ios-build.yml).
Trigger it manually from the Actions tab; it produces an unsigned `.app` bundle
runnable on the iOS Simulator.

For a real App Store `.ipa` you'll need:

1. Apple Developer account ($99/yr).
2. Signing certificate (`.p12`) + provisioning profile (`.mobileprovision`).
3. Add GitHub secrets and update the workflow — see the trailing comment in
   the workflow file for the full list.

### Option B: Cloud Mac service

[Codemagic](https://codemagic.io/) gives 500 free macOS build minutes/month and
auto-detects Capacitor projects. Hook it up to the GitHub repo and it builds
both platforms.

### Option C: Borrow a Mac

`git clone` the repo on a Mac, then:
```bash
cd frontend
npm install --legacy-peer-deps
npm run open:ios
```
Xcode opens the project. Configure signing under **Signing & Capabilities**
and **Product → Archive** to produce a `.ipa`.

## HTTP cleartext exception

Because production currently serves the API over plain HTTP, both platforms
have a narrow allow-list for `*.ntempurl.com`:

- Android: [`android/app/src/main/res/xml/network_security_config.xml`](android/app/src/main/res/xml/network_security_config.xml)
- iOS: `NSAppTransportSecurity` block in [`ios/App/App/Info.plist`](ios/App/App/Info.plist)

Once the backend moves to HTTPS, remove both exceptions — they exist purely to
unblock the current deployment.

## Updating the bundled web assets

Every time you change Angular code and want it reflected in the native app:

```bash
npm run sync:mobile
```

Then rebuild in Android Studio / Xcode.
