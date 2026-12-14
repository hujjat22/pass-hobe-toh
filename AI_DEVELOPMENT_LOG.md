# AI-Assisted Development Log

**Project:** PassHobeToh — CSE-2340 MP5 and MP6  
**Date:** 14 December 2026

## Task understanding

The project extends the earlier React study workspace. MP5 requires a responsive React SPA with the specified routes and reusable UI. MP6 adds verified `@ac.bd` authentication, protected pages, and owner-only notes in one Firestore collection named `notes`.

## AI assistance used

AI helped review the official brief and existing source, plan the Firebase integration, and draft code for Firebase initialization, authentication, protected routes, Firestore notes, and security rules. AI also helped me troubleshoot build and configuration problems and prepare the README.

I reviewed and tested the changes in my project and am responsible for understanding and explaining the submitted code.

## Implementation decisions

- Used Firebase email/password authentication and email verification. Google sign-in was enabled in Firebase Console but was not added to the app because it is optional.
- Restricted registration and access to verified `ac.bd` addresses, including institutional subdomains.
- Used one Firestore collection, `notes`, with the fields `title`, `content`, `userId`, and `createdAt`.
- Kept note details, course data, urgency, and compressed photo data inside the `content` string. Did not use Firebase Storage.
- Added Firestore rules to require a verified institutional account and enforce note ownership by UID.
- Added a note-size check and a clear error message for notes that are too large.

## Testing performed

- `npm.cmd run build` completed successfully. Vite displayed a large JavaScript chunk warning, but the build passed.
- Tested registration, email verification, sign-in, refresh persistence, sign-out, and protected routes locally.
- Confirmed a non-`ac.bd` address is rejected.
- Tested note creation, reading, editing, deletion, and refresh persistence locally and on the deployed site.
- Tested saving a note with 10 photos and confirmed it remained after refresh.
- Confirmed Firestore note documents contain the four required fields and `createdAt` is a Timestamp.
- Tested live sign-in, refresh persistence, note CRUD, sign-out, and protected-route redirection.

## Errors investigated and fixed

- `npm ci` initially failed with a Windows `EPERM` error while removing a LightningCSS file. Retrying the install completed successfully.
- The build could not resolve `firebase/auth` because Firebase was missing from the project’s dependencies. Installing Firebase from the project folder fixed the missing package, and the build passed.
- The app showed a blank page with `auth/invalid-api-key`. I had pasted Firebase’s JavaScript config snippet directly into `.env`. The browser Console exposed the error; replacing the snippet with separate `VITE_FIREBASE_...=value` lines and restarting Vite fixed the page.

## Personal reflection

I learned that a successful build does not guarantee the app will work in the browser. The blank page was confusing at first, but checking the browser Console showed that the Firebase API key was invalid because I had copied the config snippet into `.env` in the wrong format. I also learned that Windows install errors and missing packages can be diagnosed from the terminal output. Working through these issues helped me understand how to connect Firebase configuration, authentication, and Firestore, and why I need to test both the build and the running app.