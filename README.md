# PassHobeToh?

A study workspace for university students that answers one question: "Will I pass?" It shows which class you cannot afford to miss, what you need in the final, and keeps your notes in one place.

Made for CSE-2340 (Software Development I), Mini Projects 5 and 6.

## Features
- **Course priority:** courses are ranked High, Medium, Low or Below target.
- **Missed class counter:** tap only when you miss a class, with undo.
- **Final exam target:** see the marks you still need for your target total.
- **My Notes:** add, view, edit and delete notes, set a priority, and attach up-to 10 photos from the camera or gallery.
- **Dashboard:** an overview of courses and notes.
- Works on phones and desktops.

## Routes
| Path | Page |
|---|---|
| `/` | Home |
| `/login` | Sign in |
| `/register` | Register |
| `/dashboard` | Dashboard |
| `/notes` | My Notes |
| any other | Not found |

## Built with
React, Vite, React Router, Tailwind CSS and ShadCN/ui (Button, Card, Input, Alert).

## Run locally
Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

## Deploy
Import the repository into Netlify or Vercel.
- Build command: `npm run build`
- Output folder: `dist`

## Current status
This is the MP5 front-end version. Sign-in only checks that the email belongs to an ac.bd domain, pages are not yet protected, and notes are saved in the browser.

## Planned for MP6
Firebase email/password authentication with email verification, protected routes, sign-out, a Firestore `notes` collection and security rules.

## Author
Hujjat Bin Maswood
