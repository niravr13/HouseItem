# Plan: Convert This Project to an iPhone App

Your app is a **Vite + React** web app (Supabase, shadcn/Radix UI). Here are the main ways to get it on iPhone, from least to most work.

---

## Options that match your restrictions

You said you want to:
1. Use it **as an app** on iPhone (not just a webpage)
2. Do everything from **Windows** (no Mac)
3. Use it **without running the project on your computer** (works when your PC is off)

All three options below satisfy these. Pick by effort and whether you need the App Store.

| Option | App-like on iPhone? | Works from Windows? | Works without your PC? | Effort | App Store? |
|--------|---------------------|----------------------|-------------------------|--------|------------|
| **1. PWA + deploy** | ✅ Yes (Add to Home Screen → fullscreen) | ✅ Yes | ✅ Yes (deploy to Vercel/Netlify; app loads from internet) | None (already set up) | No |
| **2. Capacitor + cloud build + deploy** | ✅ Yes (real native shell, installable .ipa) | ✅ Yes (build iOS in cloud: Ionic, Codemagic) | ✅ Yes (host web app on Vercel; or install .ipa once, app runs on device) | Low–medium | Yes (optional) |
| **3. Expo + EAS Build** | ✅ Yes (native app, Expo Go for testing) | ✅ Yes (EAS builds in cloud) | ✅ Yes (install app on phone; runs on device, no PC needed) | High (rebuild UI) | Yes (optional) |

**Short answer:**  
- **Fastest and zero extra work:** **PWA** — deploy to Vercel/Netlify from Windows, open the URL on iPhone, Add to Home Screen. Use the icon anytime; your PC can be off.  
- **Real installable app, keep this codebase:** **Capacitor** — do it on Windows, use a cloud service to build the .ipa; host the app or install on device so it doesn’t depend on your PC.  
- **Best native feel, okay to rebuild UI:** **Expo** — build on Windows with EAS, install on iPhone; app runs on the phone, no PC required.

---

## Option 1: PWA — Ship as “Add to Home Screen” (Already set up)

**What it is:** Users open your site in Safari and tap “Add to Home Screen.” The icon opens your app fullscreen (no browser UI). No App Store.

| | |
|---|---|
| **Effort** | Done (meta tags + manifest already added) |
| **Code changes** | None |
| **Mac required?** | No |
| **Apple Developer ($99/yr)?** | No |
| **App Store?** | No — you share a link; users add to home screen |

**Steps to “ship”:**
1. Build: `npm run build`
2. Host the `dist/` folder (e.g. Vercel, Netlify, your own server).
3. Share the URL. Users on iPhone: Safari → your URL → Share → Add to Home Screen.

**Limits:** No App Store listing, no push notifications on iOS (until Apple supports them for PWAs), some device APIs limited. Good for MVPs and internal tools.

---

## Use it without your computer (always online)

To use the app on your iPhone (or anywhere) **without running the project on your PC**, you need to **deploy** the built app to a host. The app then runs on their servers 24/7 — your computer can be off.

**Quick path (free, from Windows):**

1. **Build once:**  
   `npm run build`  
   (Creates the `dist/` folder.)

2. **Deploy to Vercel (free):**
   - Sign up at [vercel.com](https://vercel.com) (GitHub/email).
   - Install Vercel CLI: `npm i -g vercel`
   - In your project folder: `vercel` (log in if asked, accept defaults).
   - Vercel will build and give you a URL like `https://your-project.vercel.app`.

3. **Use that URL everywhere:**
   - On iPhone: open that URL in Safari → Add to Home Screen. The app works whenever you open it; no need for your PC to be on.

**Alternative:** Netlify — drag-and-drop the `dist/` folder at [app.netlify.com](https://app.netlify.com) → “Deploy” → you get a URL. Same idea: share that URL; the app is always available.

After deployment, you only run the project on your computer when you’re **developing**. For using the app (you or others), everyone uses the hosted URL.

---

## Option 2: Capacitor — Wrap your existing web app in a native shell

**What it is:** Your same Vite/React app runs inside a native iOS app (WebView). One codebase for web and iOS. Real `.ipa` you can install or submit to the App Store.

| | |
|---|---|
| **Effort** | Low–medium (add Capacitor, fix a few configs) |
| **Code changes** | Mostly config; some tweaks for native (status bar, safe area, optional native plugins) |
| **Mac required?** | Yes, to build the iOS app (Xcode) — or use a cloud build service |
| **Apple Developer ($99/yr)?** | Only if you publish to the App Store |
| **App Store?** | Yes, possible |

**High-level steps:**
1. **Add Capacitor**  
   - Install: `npm install @capacitor/core @capacitor/cli @capacitor/ios`  
   - Run: `npx cap init` (app name, bundle ID, set web asset dir to `dist`).

2. **Build the web app**  
   - `npm run build`  
   - Capacitor will serve from `dist/`.

3. **Add iOS platform**  
   - `npx cap add ios`  
   - Opens Xcode project in `ios/`.

4. **Build in Xcode (on a Mac)**  
   - Open `ios/App/App.xcworkspace` in Xcode.  
   - Select your device or simulator → Run.  
   - For real device: Apple ID + (for App Store) Apple Developer account.

5. **Ongoing workflow**  
   - After any web change: `npm run build` then `npx cap sync ios` (and reopen/run in Xcode if needed).

**Optional:** Use a cloud build (e.g. Ionic App Flow, or CI that runs on a Mac) if you don’t have a Mac.

**Good for:** Fastest path to a real iPhone app with your current stack and minimal rewrite.

---

## Option 3: React Native / Expo — Rebuild UI for a native app

**What it is:** A separate (or new) app using React Native. Screens use native iOS components. Best performance and “native” feel. Expo lets you use Expo Go for testing and EAS Build for building in the cloud (no Mac required for the build).

| | |
|---|---|
| **Effort** | High (new or parallel codebase, different UI layer) |
| **Code changes** | Reuse: Supabase client, React Query, types, business logic, API calls. Replace: all UI (Radix/shadcn are web-only → use React Native / Expo components). |
| **Mac required?** | No for building (EAS Build in cloud). Yes if you want to run Xcode locally. |
| **Apple Developer ($99/yr)?** | Only if you publish to the App Store (or TestFlight) |
| **App Store?** | Yes |

**High-level steps:**
1. **Create an Expo app**  
   - e.g. `npx create-expo-app@latest my-app-ios` (separate folder or monorepo).

2. **Reuse what you can**  
   - Supabase: same `@supabase/supabase-js`, env/config.  
   - Data/API layer: move or share types, React Query (or TanStack Query with RN), hooks that fetch data.  
   - Business logic: validation, formatting, state machines — copy or share (e.g. shared package or copy-paste).

3. **Rebuild UI**  
   - Replace Radix/shadcn with React Native components (View, Text, ScrollView, etc.) and/or a UI kit (e.g. React Native Paper, Tamagui, NativeWind for Tailwind-like styling).  
   - Replace `react-router-dom` with Expo Router or React Navigation.

4. **Test on device**  
   - Run `npx expo start` and scan QR with Expo Go on your iPhone (same WiFi).

5. **Build for iOS**  
   - EAS Build: `eas build --platform ios` (Expo account, optional Apple Developer for distribution).  
   - Produces an `.ipa` you can install via TestFlight or submit to the App Store.

**Good for:** Long-term native experience and App Store presence; worth it if you want a dedicated mobile product.

---

## Comparison

| | PWA (Option 1) | Capacitor (Option 2) | React Native / Expo (Option 3) |
|---|---|---|---|
| **Effort** | None (done) | Low–medium | High |
| **Keep current code** | 100% | ~100% | Logic only; new UI |
| **Feels “native”** | Web in fullscreen | Web in native shell | Native |
| **App Store** | No | Yes | Yes |
| **Mac needed** | No | Yes (or cloud) | No (EAS) / Yes (Xcode) |
| **$99 Apple Dev** | No | Only for store | Only for store |

---

## Option for Windows (no Mac)

You can do everything from Windows for these paths:

| Goal | What to use | From Windows |
|------|-------------|--------------|
| **Ship as “app” quickly, no App Store** | **PWA (Option 1)** | ✅ 100% on Windows. Build with `npm run build`, host `dist/` on Vercel/Netlify from Windows. Users add to home screen on iPhone. No Mac ever. |
| **Real iOS app / .ipa, keep this codebase** | **Capacitor (Option 2)** | ✅ Develop on Windows (add Capacitor, `npm run build`, `npx cap add ios`). To get the actual iOS build without a Mac: use **Ionic App Flow** (cloud build), **Codemagic**, or **GitHub Actions** with a Mac runner. You push code; the cloud Mac runs Xcode and gives you the `.ipa`. |
| **Native app, no Mac for build** | **Expo (Option 3)** | ✅ 100% on Windows. Create Expo app on Windows, develop on Windows, test with Expo Go on your iPhone. Run **`eas build --platform ios`** from Windows — Expo’s servers build the `.ipa` in the cloud. No Mac needed. |

**Recommendation if you’re on Windows only:**  
- Easiest: **PWA** — no Mac, no cloud build, ship the link.  
- Want a real `.ipa` / App Store and want to keep this Vite app: **Capacitor + cloud build** (Ionic, Codemagic, etc.).  
- Want a native app and are okay rebuilding UI: **Expo + EAS Build** — everything from Windows, including the iOS build.

---

## Suggested path

- **Ship quickly, no App Store:** Use **Option 1 (PWA)** — host the built app and share the link.
- **Want a real installable app / App Store with minimal change:** Use **Option 2 (Capacitor)** — add Capacitor, build web, add iOS, open in Xcode.
- **Want best native UX and long-term mobile product:** Plan for **Option 3 (Expo)** — new/parallel app, reuse Supabase + logic, rebuild UI with React Native.

If you tell me which option you want (e.g. “Capacitor” or “Expo”), the next step is a concrete checklist (commands and file changes) for that option only.
