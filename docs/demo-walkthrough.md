# Demo Walkthrough

This walkthrough uses only the local seed data. No Gemini key is required; the suggestion panel displays its rule-based fallback.

## Before You Start

From the repository root, install the packages and start both apps:

```sh
npm install
npm --prefix client install
npm --prefix server install
npm run dev
```

Open <http://localhost:5173/books>. The API starts with Amina Yusuf as the selected demo student. Data changes reset when the server restarts.

## Flow

1. Search for `space` and wait for the results count and matching books. Try the genre or availability filters, then open a result.
2. On the catalogue record, review the availability and request a reservation if a copy is available. The reservation action reports success or a server-side conflict.
3. Open **Reservations** to see the request. Cancel it to see the confirmation flow and updated status.
4. Open **History** to inspect the seeded active, returned, and overdue loans. Use the status filter to narrow the list.
5. Open **Alerts** to see due-soon or overdue items. Mark an unread alert as read; the count and alert state update immediately.
6. Return to a book detail and choose **Generate suggestions**. Without `GEMINI_API_KEY`, the API uses its deterministic rule-based recommender. Edit a reason or remove a suggestion, then accept or discard the draft.

## Async States

To demonstrate loading and error feedback while the API is running, append `?simulate=slow` or `?simulate=error` to an API request. For example, open <http://localhost:5173/api/books?simulate=slow> to see a delayed API response. Simulated failures are for local development and are disabled in production.

## Optional Gemini Demo

Set `GEMINI_API_KEY` in `server/.env`, restart the server, and generate suggestions from a book detail page. The source badge identifies Gemini or the rule-based fallback. The prompt uses approved book catalogue fields and reading level; the student's name and ID are not sent. The result remains an editable draft and is not stored by the prototype.
