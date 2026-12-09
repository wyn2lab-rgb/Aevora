PROJECT AEVORA — MOBILE PWA STARTER
Version: 0.1
Target device: HONOR X6c (128 GB storage, 6 GB physical RAM + 6 GB virtual RAM)

WHAT THIS IS
A lightweight installable-style web app starter. It establishes the Aevora interface, navigation, a local demo conversation, web-app manifest and offline app-shell caching.

IMPORTANT LIMITATIONS
- This is a user-interface prototype, not yet connected to an AI model.
- Messages are not sent to an AI service and are not synced to Google Drive.
- The service worker and install experience require HTTPS hosting (or localhost for testing).
- Do not put private API keys in browser JavaScript. A secure backend will be required for AI-provider integration.

NEXT DEVELOPMENT STEPS
1. Put this folder in a private GitHub repository or keep a local backup.
2. Deploy it to a trusted HTTPS static host.
3. Open the HTTPS address in Chrome on the HONOR X6c.
4. Use Chrome menu > Add to Home screen / Install app.
5. Test the interface and offline shell.
6. Add secure backend and AI connection.
7. Add authenticated Google Drive integration and portable memory.

FILES
index.html              Main app screen
styles.css              Mobile-first design
app.js                  Interface behaviour and local demo chat
manifest.webmanifest    Installable web app metadata
service-worker.js       Offline app-shell caching
icons/                  App icons
