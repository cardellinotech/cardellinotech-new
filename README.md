# CardellinoTech — bilingual one-pager

A landing page built with Next.js App Router, React, TypeScript and plain CSS. It has no analytics, external font requests, database or email API.

## Run

Use Node.js 22.18 or later (Node.js 24 is used for verification).

```sh
npm ci
npm run dev
```

German: `/de`, English: `/en`. `/` redirects to `/de`. Both language pages are statically generated; invalid language routes return 404.

```sh
npm run test
npm run lint
npm run build
npm run typecheck
npm start
```

## Inquiries

General inquiry links lead to the contact section. Package links prepare a localized email to `hello@cardellino.tech`, with the selected package in the subject and message. Visitors send the message from their own email app. The site does not send, store or confirm delivery of messages. The address remains visible for copying.

## Legal pages

`/de/imprint`, `/en/imprint`, `/de/privacy` and `/en/privacy` use public business details in `lib/business.mjs`. Hosting and technical deletion are handled in a separate PR. The privacy notice includes the agreed Nuremberg/Hetzner hosting plan and retention policy (7-day logs, 6-month non-retainable closed inquiries, statutory business-record retention and 30-day rolling technical backups). It remains visibly a draft until the deletion rules, hosting configuration and data-processing agreement have been verified. Set `hostingPrivacyReviewed` only after updating and reviewing the final notice. Legal pages currently use `noindex`.

[Contact and legal handover](docs/contact-and-legal.md) lists outstanding confirmations. [Launch checklist](docs/launch-checklist.md) covers deployment work. [Positioning research](docs/positioning-research.md) documents the content decisions.
