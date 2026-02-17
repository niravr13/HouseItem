# Capacitor + Codemagic (iOS build from Windows)

Capacitor is set up so your existing web app runs inside a native iOS shell. Codemagic builds the iOS app in the cloud so you don't need a Mac.

## What was added

- **Capacitor** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`) and `capacitor.config.ts`
- **Vite** `base: './'` so assets load correctly in the native app
- **iOS project** in `ios/` (commit this folder to Git)
- **codemagic.yaml** workflow that builds an IPA on Codemagic’s Mac runners

## Local commands (Windows)

```powershell
# Build web app and sync into iOS project
npm run build
npx cap sync ios

# If you had a Mac: open Xcode and run on device/simulator
# npx cap open ios
```

## Build iOS in the cloud (Codemagic)

1. **Push the repo to Git**  
   Commit and push everything (including the `ios/` folder) to GitHub, GitLab, or Bitbucket.

2. **Connect Codemagic**  
   - Go to [codemagic.io](https://codemagic.io) and sign up.  
   - Add your repository (connect the same Git account).

3. **Start a build**  
   - The workflow `ios-capacitor` is in `codemagic.yaml`.  
   - It runs on push to `main` or `master`, or you can start a build manually in the Codemagic dashboard.  
   - Codemagic will: install deps → build web app → sync to iOS → build IPA.

4. **Get the IPA**  
   - When the build finishes, download the **artifact** (the `.ipa` file) from the build page.  
   - You can install it on your iPhone via TestFlight, Ad Hoc, or App Store (see below).

## Optional: App Store / TestFlight

To publish to TestFlight or the App Store:

1. **Apple Developer account** ($99/year) and an app in App Store Connect.
2. **Codemagic code signing**  
   - In Codemagic: add the **App Store Connect** integration (API key + signing).  
   - In `codemagic.yaml`: uncomment the `ios_signing`, `app_store_connect`, and (if you want) the “Increment build number” and “Set up code signing” script blocks.  
   - Set `APP_STORE_APP_ID` in the workflow `vars` to your app’s numeric ID from App Store Connect.

After that, you can enable `submit_to_testflight: true` in the workflow to upload builds to TestFlight automatically.

## Bundle ID and app name

- **Bundle ID:** `dev.lovable.app` (in `capacitor.config.ts`).  
  Change it to your own (e.g. `com.yourcompany.appname`) before publishing.  
  Update the same value in Codemagic’s `ios_signing.bundle_identifier` if you use signing there.
- **App name:** `Lovable App` (in `capacitor.config.ts`). Change if you like.

## Summary

- **Local:** `npm run build` → `npx cap sync ios` (and optionally `cap open ios` on a Mac).  
- **Cloud:** Push to Git → Codemagic runs `ios-capacitor` → download the `.ipa` from the build artifacts.
