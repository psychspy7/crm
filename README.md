# KittyCorp CRM

A sales workspace for managing opportunities, contacts, drafts and follow-up workflows. Lisa answers questions using the current workspace and KittyCorp's published company, leadership and contact pages.

## Demo and team workspace

The public demo uses fictional records. Demo changes use browser storage. Select **Team sign-in** to open the private Firestore workspace with an invited email address. The private workspace starts empty.

### LISA

**Workspace** uses current CRM records and public company references in the browser. LISA also supports KittyCorp product lookups, the time in IST or UTC, arithmetic, common Hindi and Hinglish CRM phrases, and browser read-aloud. These skills are adapted from [Kitty Labs’ LISA project](https://github.com/psychspy7/LISA-).

**LISA Cloud** connects signed-in members to the existing LISA Beta gateway after they review the current consent policy. It sends questions typed into Cloud and its recent Cloud turns. The gateway receives the web app version and pseudonymous IDs for consent, without access to Workspace data. The CRM integration uses device and consent registration and skips Beta conversation archiving. Members can disconnect by selecting **Withdraw consent**.

Email and WhatsApp are opportunity channels. The inbox saves drafts and replies for review in the workspace. Direct message delivery and external workflow services require a separate integration.

The overview shows the next seven days of follow-ups alongside conversations awaiting review. **Analytics** reports won revenue, win rate, closed outcomes, and source performance over a selectable reporting period. Win rate counts dated won and lost deals. Edit a closed deal to correct its close date.

## Run locally

Serve the `public` folder with any static file server, for example `python -m http.server 8000 --directory public`. Open [the local workspace](http://localhost:8000). Sign-in uses the authorized production domain for email link callbacks.

## Hosting and access

Vercel serves the `public` directory. Firebase Auth uses email links, and Firestore membership controls access to the shared `sales` workspace. Firebase web identifiers are public. Store admin credentials outside the repo.

An administrator can invite staff by adding a document at `workspaces/sales/members/<email in lowercase>` in the Firebase console, with the boolean field `active` set to true. To remove access, set it to false. Set `monthlyTarget` on `workspaces/sales` to the sales target in USD. Deploy updated rules with `firebase deploy --only firestore --project kittycorp-crm`.

Company references include the [KittyCorp profile](https://thekittycorp.com/company), [leadership](https://thekittycorp.com/team) and [contact information](https://thekittycorp.com/contact).

