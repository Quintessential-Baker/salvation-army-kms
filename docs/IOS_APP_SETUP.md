# iPhone & iPad App: Setup, Testing and App Store

The KMS website is also packaged as a native app, built with [Capacitor](https://capacitorjs.com). It shows as **SA Kitchen** on the home screen and is listed as **Salvation Army KMS** on the App Store.
The website on GitHub Pages keeps working exactly as before. The app adds:

- **Offline use:** every library, style and font ships inside the app. Changes made while offline are saved on the device and uploaded when the connection returns.
- **Camera:** the recipe QR scanner uses the native camera scanner. A photo helper (`takePhotoNative` in `js/native.js`) is ready for any screen that needs photos.
- **Offline sign-in:** anyone who has signed in online on a device can sign in there without a connection for 30 days. A salted hash of their PIN (never the PIN itself) is kept in the iPhone Keychain or Android Keystore. Five wrong PINs erase it, and the next sign-in must be online.
- **Push notifications:** every alert the KMS already emails (PO and recipe approvals, urgent messages, low stock, temperature and other smart alerts, the weekly digest) is also sent as a push notification to that person's phone or iPad.

| Path | What it is |
| --- | --- |
| `capacitor.config.json` | App name, bundle ID and plugin settings |
| `scripts/build-www.mjs` | Builds the offline copy of the site into `www/` |
| `js/native.js` | Camera, scanner and push code (does nothing on the website) |
| `ios/` | The Xcode project |
| `android/` | The Android Studio project (for later) |
| `supabase/push_notifications.sql` | Table and function that store each device's push token |
| `supabase/functions/send-push/` | Edge Function that sends pushes through Apple |

---

## Part 1: One-time setup on your Mac

1. Install **Xcode** from the Mac App Store, open it once, and accept the license.
2. Install **Node.js 24 LTS** from <https://nodejs.org>. (Capacitor 9 needs Node 24 or newer.) Check it in Terminal with `node -v`.
3. Get the code:
   ```bash
   git clone https://github.com/Quintessential-Baker/salvation-army-kms.git
   cd salvation-army-kms
   npm install
   ```
4. In Xcode, open **Settings → Accounts**, click **+**, and sign in with your Apple Developer account.

## Part 2: Pick the bundle ID (do this before the first upload)

The bundle ID is the app's permanent identifier. It can't be changed after the app is on the App Store.
It is set to `com.quintessentialbaker.butlerkms`.

1. If you want a different one, change `appId` in `capacitor.config.json`.
2. Then in Xcode (Part 3, step 2) set the same value under **Signing & Capabilities → Bundle Identifier**.

## Part 3: Run the app on your iPhone or iPad

1. In Terminal, in the project folder, run:
   ```bash
   npm run ios
   ```
   This builds the offline site, copies it into the iOS project, and opens Xcode.
2. In Xcode, click **App** in the left sidebar, choose the **App** target, then the **Signing & Capabilities** tab:
   1. Tick **Automatically manage signing**.
   2. Set **Team** to your developer account.
3. Still on **Signing & Capabilities**, click **+ Capability** and add **Push Notifications**.
4. Plug in your iPhone or iPad. On the device, allow **Developer Mode** if asked (Settings → Privacy & Security → Developer Mode).
5. Pick the device at the top of Xcode and press **▶ Run**.
6. Sign in with your PIN. When the app asks, allow **Notifications**, and allow the **Camera** the first time you scan.

Every time the website code changes, run `npm run sync` (or `npm run ios`) before building again. The app carries its own copy of the site, so changes reach the app only through a new build.

### If the app sticks on a blank or splash screen

1. In Terminal, in the project folder, run `npm run sync`. The app shows nothing if this step was skipped, because Xcode builds whatever was last copied into `ios/App/App/public`.
2. In Xcode, choose **Product → Clean Build Folder**, then press **▶ Run** again.
3. If a red box appears at the bottom of the screen, take a screenshot of it and send it.
4. To see the full console:
   1. On the iPhone, open **Settings → Apps → Safari → Advanced** and turn on **Web Inspector**.
   2. On the Mac, open **Safari → Settings → Advanced** and tick **Show features for web developers**.
   3. With the app running, open Safari's **Develop** menu, choose your iPhone, then **localhost**. The **Console** tab shows any errors.

## Part 4: Turn on push notifications (Apple key + Supabase)

1. Go to <https://developer.apple.com/account/resources/authkeys/list> and click **+**.
2. Name it "KMS Push", tick **Apple Push Notifications service (APNs)**, then **Continue → Register**.
3. **Download** the `.p8` file (Apple lets you download it only once) and note the **Key ID**.
4. Note your **Team ID** (top right of the developer site, or **Membership details**).
5. In the Supabase dashboard, open **SQL Editor**, paste the contents of `supabase/push_notifications.sql`, and click **Run**.
6. In Supabase, open **Edge Functions → Secrets** and add:

   | Name | Value |
   | --- | --- |
   | `APNS_KEY_ID` | Key ID from step 3 |
   | `APNS_TEAM_ID` | Team ID from step 4 |
   | `APNS_PRIVATE_KEY` | The whole text of the `.p8` file, including the BEGIN/END lines |
   | `APNS_BUNDLE_ID` | The bundle ID from Part 2 |
   | `APNS_ENV` | `development` while testing from Xcode; change to `production` for TestFlight and the App Store |

7. Deploy the function. Either install the Supabase CLI and run
   `supabase functions deploy send-push --project-ref vydclmlheskrvvtvemky`,
   or in the dashboard choose **Edge Functions → Deploy a new function**, name it `send-push`, and paste in `supabase/functions/send-push/index.ts`.
8. Test it: in the app, sign in on your phone, then from another device send yourself an urgent message in the KMS. A notification should appear.

## Part 5: TestFlight (staff and volunteers)

1. Go to <https://appstoreconnect.apple.com> → **Apps → + → New App**. Choose iOS, name **Salvation Army KMS**, your bundle ID, and a SKU such as `sa-butler-kms`.
2. In Xcode, set the device at the top to **Any iOS Device (arm64)**, then **Product → Archive**.
3. When the Organizer window opens, click **Distribute App → App Store Connect → Upload**.
4. After about 15 minutes the build appears in App Store Connect under **TestFlight**.
5. Add testers:
   - **Internal testers** (up to 100 people on your developer team): no review needed.
   - **External testers** (up to 10,000 people): add a group, then share the public TestFlight link with staff and volunteers. The first build gets a short Apple review.
6. Set `APNS_ENV` to `production` in Supabase (TestFlight builds use Apple's production push service).

## Part 6: App Store release

1. In App Store Connect, fill in the description, keywords, support URL, privacy policy URL, and screenshots (6.9" iPhone and 13" iPad sizes).
2. Under **App Privacy**, declare the data the app collects (staff names, kitchen records, device push tokens).
3. Under **App Review Information**, give Apple a **demo login**: a test user and PIN with access to the main screens. Apple rejects apps behind a login if it can't sign in.
4. Attach your written permission from The Salvation Army to use its name and marks, in **App Review Information → Notes / Attachment**.
5. Choose the build and click **Submit for Review**.
6. While the app is for staff and volunteers only, consider asking for **unlisted distribution**
   (<https://developer.apple.com/support/unlisted-app-distribution/>). The app stays off search, and only people with the link can install it. Switch to a public listing once the public features are added.

## App icon and splash screen

1. Put a 1024×1024 PNG icon (no transparency) at `assets/icon.png`, and optionally a 2732×2732 `assets/splash.png`.
2. Run `npx @capacitor/assets generate --ios --android`.
3. Run `npm run sync`.

## Known limits (phase 1)

- **Offline sign-in has limits.** It only works for someone who signed in online on that device in the last 30 days. If an admin resets or deactivates someone's PIN, the old PIN keeps working offline on that person's devices until they next connect, or for up to 30 days.
- **Offline edits use "last save wins."** When a device reconnects, its offline changes are uploaded before it downloads the latest data. If two devices change the same records while both are offline, the one that reconnects last wins.
- **Smart alerts are sent from whichever signed-in device runs the check**, the same as the website does today. Reminders at fixed times (such as shift reminders) would need a scheduled server job, which is a follow-up.
- **Android, Apple Watch and Apple TV** are later phases. The Android project is already here but needs Firebase set up before it can receive pushes.
