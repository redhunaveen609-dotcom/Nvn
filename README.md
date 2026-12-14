# JARVIS Android PWA

A phone-first installable web app. It works as a home-screen app after hosting over HTTPS.

## Included features
- Futuristic mobile dashboard
- Text chat
- Browser speech-to-text (Chrome support required)
- Text-to-speech replies
- Local commands: time, date, open YouTube/Google, web search
- Optional Gemini AI connection
- PWA manifest + service worker for installation/offline shell

## Install on Android
1. Upload the contents of this folder to a static HTTPS host (GitHub Pages is a free option).
2. Open the published HTTPS URL in Chrome on Android.
3. Tap Chrome menu (⋮) > **Install app** or **Add to Home screen**.
4. Launch JARVIS from the new home-screen icon.

## Free GitHub Pages publishing
1. Sign in to GitHub and create a new public repository named `jarvis-android`.
2. Upload all files from this folder to the repository root.
3. Open repository Settings > Pages.
4. Under Build and deployment choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
5. Wait for the published HTTPS URL and open it on your Android phone.

## Enable AI answers
1. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/app/apikey
2. Open JARVIS > Settings and paste the key.
3. Save. Ask a general question.

Important: this is a browser-only starter implementation. A key saved in local browser storage can be exposed to anyone who can inspect the app/browser. Do not put a paid or sensitive key in a public app. Check provider's current free-tier limits and terms. For a private production app, put the key behind a server-side proxy and add authentication.

## Voice notes
Speech recognition availability depends on browser/device and may use an online recognition service. Grant microphone permission. The app uses browser speech synthesis for spoken replies. It does not run a continuous always-on wake word in the background; Android restricts this for ordinary web apps.

## Safety
This app opens websites only for explicit commands. It does not silently read messages, access contacts, record in the background, send messages, make purchases, or execute arbitrary shell commands.
