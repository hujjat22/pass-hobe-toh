# PassHobeToh?

A study workspace for university students. PassHobeToh helps students track missed classes, calculate attendance priority, estimate final exam marks needed, and keep personal course notes.

This is the CSE-2340 Software Development I MP5 and MP6 mini project.

## Features

- Email/password registration and sign-in with Firebase Authentication
- Registration and sign-in restricted to `@ac.bd` and institutional subdomains such as `@iiuc.ac.bd`
- Email verification required before entering the private workspace
- Persistent sign-in, protected dashboard and notes routes, and sign-out
- Course priority based on missed classes and required attendance
- Final exam target calculator
- Private Firestore notes with create, read, edit, and delete
- Up to 10 compressed photos per note; photos are stored in the note’s `content` field
- Responsive layout and ShadCN/ui Button, Card, Input, and Alert components

Google sign-in is not implemented in the app; the required email/password flow is used.

## Routes

| Path | Access | Purpose |
|---|---|---|
| `/` | Public | Home page |
| `/login` | Public | Sign in |
| `/register` | Public | Register |
| `/dashboard` | Verified account required | Course and note overview |
| `/notes` | Verified account required | Manage personal notes |
| Any other path | Public | Not found page |

## Firestore data model

The application uses one Firestore collection: `notes`.

Each document has exactly these fields:

| Field | Type | Description |
|---|---|---|
| `title` | String | Note or course title |
| `content` | String | JSON-encoded note details, including text, course data, urgency, and photo data |
| `userId` | String | UID of the note owner |
| `createdAt` | Timestamp | Firestore server timestamp |

The app queries notes by the signed-in user’s UID. Firestore Security Rules enforce verified institutional email and document ownership. The app does not use Firebase Storage.

Photos are resized and compressed in the browser before saving. The app checks the serialized note size before sending it to Firestore and shows an error if the note is too large.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Firebase project
- A Vercel account for the deployed version

## Run locally

From the project directory in PowerShell:

```powershell
npm.cmd install
Copy-Item .env.example .env
```

If `.env` already exists, keep it and edit its values instead of copying over it.

Set the Firebase web app values in `.env`:

```env
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_web_app_id
```

Then start the development server:

```powershell
npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

To make a production build locally:

```powershell
npm.cmd run build
```

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Enable **Email/Password** in **Authentication → Sign-in method**.
3. In **Authentication → Settings → Authorized domains**, add `localhost` and the deployed site domain.
4. Create a **Standard edition** Cloud Firestore database in **Production mode**.
5. Publish the rules below in **Firestore Database → Rules**.
6. Add the Firebase Web app config values to the local `.env` file.

Email verification is sent during registration. Unverified users cannot enter `/dashboard` or `/notes`.

## Firestore Security Rules

These rules allow only verified `ac.bd` users to read their own notes. They require the four specified fields, reject additional fields, and keep `createdAt` unchanged during edits.

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email is string
        && request.auth.token.email_verified == true
        && request.auth.token.email.lower()
          .matches('^[^@]+@([a-z0-9-]+\\.)*ac\\.bd$');
    }

    function hasValidNoteFields() {
      return request.resource.data.keys().hasAll([
          'title',
          'content',
          'userId',
          'createdAt'
        ])
        && request.resource.data.keys().hasOnly([
          'title',
          'content',
          'userId',
          'createdAt'
        ])
        && request.resource.data.title is string
        && request.resource.data.title.size() > 0
        && request.resource.data.title.size() <= 200
        && request.resource.data.content is string
        && request.resource.data.content.size() <= 950000
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.createdAt is timestamp;
    }

    match /notes/{noteId} {
      allow get, list: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;

      allow create: if isVerifiedInstitutionalUser()
        && hasValidNoteFields();

      allow update: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid
        && hasValidNoteFields()
        && request.resource.data.createdAt == resource.data.createdAt;

      allow delete: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;
    }
  }
}
```

## Deploy to Vercel

1. Import the GitHub repository into Vercel.
2. Use `npm run build` as the build command and `dist` as the output directory.
3. In **Project Settings → Environment Variables**, add:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. Add the deployed Vercel domain to Firebase Authentication’s authorized domains.
5. Redeploy after changing environment variables.

The project includes `vercel.json` so client-side routes can load directly and after refresh.

## Verification performed

- `npm.cmd run build` completed successfully. Vite reported a large JavaScript chunk warning, but the build passed.
- Tested registration, email verification, sign-in, refresh persistence, sign-out, and protected routes locally.
- Confirmed a non-`ac.bd` address is rejected.
- Tested note create, read, edit, delete, and refresh persistence locally and on the deployed site.
- Tested saving a note with 10 photos and confirmed it remained after refresh.
- Confirmed Firestore documents have the four required fields and `createdAt` is a Timestamp.

## Environment safety

- Keep the real `.env` file out of GitHub and the submitted ZIP.
- `.gitignore` excludes `.env` and includes `.env.example`.
- Do not store passwords or authentication tokens in Firestore or localStorage.
- Do not use public Firestore rules.

## Submission ZIP

Include the source files, `README.md`, `firestore.rules`, `.env.example`, `package.json`, and `package-lock.json`.

Exclude `node_modules`, the real `.env`, and local build output (`dist`).

## Author

Hujjat Bin Maswood