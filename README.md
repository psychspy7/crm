# KittyCorp CRM

A sales workspace for managing opportunities, contacts, drafts and follow-up workflows. Lisa answers questions using the current workspace and KittyCorp's published company, leadership and contact pages.

## Demo and team workspace

The public demo uses fictional records. Demo changes use browser storage. Select **Team sign-in** to open the private Firestore workspace with an invited email address. The private workspace starts empty. Lisa processes company and CRM queries in the browser and links to supporting records or public pages.

Email and WhatsApp are opportunity channels. The inbox saves drafts and replies for review in the workspace. Direct message delivery and external workflow services require a separate integration.

## Run locally

Serve the `public` folder with any static file server, for example `python -m http.server 8000 --directory public`. Open [the local workspace](http://localhost:8000). Sign-in uses the authorized production domain for email link callbacks.

## Hosting and access

Vercel serves the `public` directory. Firebase Auth uses email links, and Firestore membership controls access to the shared `sales` workspace. Firebase web identifiers are public. Store admin credentials outside the repo.

An administrator can invite staff by adding a document at `workspaces/sales/members/<email in lowercase>` in the Firebase console, with the boolean field `active` set to true. To remove access, set it to false. Set `monthlyTarget` on `workspaces/sales` to the sales target in USD. Deploy updated rules with `firebase deploy --only firestore --project kittycorp-crm`.

Company references include the [KittyCorp profile](https://thekittycorp.com/company), [leadership](https://thekittycorp.com/team) and [contact information](https://thekittycorp.com/contact).

