# Kiplombe HMIS Mobile App

Android mobile application for ward rounds and asset verification.

## Features

- **Ward Rounds**: View and manage inpatient admissions, record vitals, and track patient care
- **Asset Verification**: Scan and verify critical assets, record maintenance logs, and track asset status

## Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio
- Java Development Kit (JDK) 17+

## Setup

1. Install dependencies:
```bash
npm install
```

2. For Android, install pods (if needed):
```bash
cd android && ./gradlew clean && cd ..
```

3. Configure API endpoint in `src/config/api.ts`:
   - Development: `http://10.0.2.2:3003` (Android emulator)
   - Production: Update with your server URL

## Running the App

### Android
```bash
npm run android
```

### Start Metro Bundler
```bash
npm start
```

For detailed run steps (env, device vs emulator, `adb reverse`), see **[BUILD.md](BUILD.md)**.

### Development vs release (Metro)

- **Debug build** (default): The app loads JavaScript from **Metro** on your machine. You need `npm start` (and `adb reverse tcp:8081 tcp:8081` for a USB device) for the app to load or reload. If Metro is stopped, the app won’t load until you start it again (or use a release build).
- **Release build**: The JS bundle is inside the APK. The app runs **without Metro** and works offline after install. Building and installing a release APK **does not affect your development setup**—when you run `npm run android` again, the debug build is installed and you’re back to normal dev.

To try a release build (e.g. to test without Metro):

```bash
. ./env.sh
npm run android:release
```

APK output: `android/app/build/outputs/apk/release/app-release.apk`. Install with `adb install -r android/app/build/outputs/apk/release/app-release.apk`. Full details: **BUILD.md**.

## Project Structure

```
mobile/
├── android/          # Android native code
├── src/
│   ├── screens/      # App screens
│   ├── services/     # API services
│   ├── components/   # Reusable components
│   ├── navigation/   # Navigation setup
│   ├── config/       # App configuration
│   └── utils/        # Utility functions
├── App.tsx           # Main app component
└── package.json      # Dependencies
```

## API Integration

The app connects to the Kiplombe HMIS API:
- Base URL: Configured in `src/config/api.ts`
- Authentication: JWT tokens stored in AsyncStorage
- Endpoints:
  - `/api/auth/login` - User authentication
  - `/api/inpatient/*` - Inpatient management
  - `/api/assets/*` - Asset management

## Building for Production

### Android APK (release – no Metro required)
```bash
. ./env.sh
npm run android:release
```

Or from the `android` folder: `./gradlew assembleRelease`.  
The APK will be in `android/app/build/outputs/apk/release/app-release.apk`. See **BUILD.md** for install steps and notes.

### Android AAB (for Play Store)
```bash
cd android
./gradlew bundleRelease
```

## Development Notes

- The app is self-contained and manages its own dependencies
- API endpoint can be configured per environment
- Authentication tokens are stored securely using AsyncStorage
- The app can be deployed independently from the main web application
- **Debug vs release**: Debug needs Metro; release APK runs standalone. Doing a release build does not interfere with development—run `npm run android` again to return to debug. Full build and run notes: **BUILD.md**
- **Git**: `.gitignore` is set for this mobile app (build outputs, `node_modules`, `.env*`, etc.). To push to GitHub, see **BUILD.md** → **Version control (Git) – push to GitHub**.
