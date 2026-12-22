<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Public landing content above the fold must render visibly in server HTML without waiting for client hydration, so slow mobile connections never show a broken or empty first screen.
- Session alerts use the dedicated account-activity email template, separate from early-access requests and authorization roles, so sign-ins are not misclassified as beta registrations.
- Walkthrough registrations use a dedicated event/email-unique table and shared client/server validation; only admin-scoped server reads may expose attendee details.
- Walkthrough owner notifications use a fixed-recipient template after saving; duplicate registration retries never resend or expose attendee membership.
- Registration validation tests live in tests/ and run with bun test, outside the app TypeScript include.
- Partnership enquiries are written only by the public server function (service role) after spam and duplicate checks; visitors have no table access and admins read and change stage through role-checked server functions, so the pipeline never depends on client-side trust.
- The partnership brochure lives in a private bucket behind a single-row record and is served by a public download route; uploads go through an admin server function that checks real PDF bytes, so the public button only appears for a valid file.
- Emails sent to an address typed into a public form use fixed wording with no visitor-supplied content, so the form cannot be used to relay messages.
