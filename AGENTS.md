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

## Project rules

- Compliance audit reports are read and written only by server functions using the service-role client, looked up by an unguessable share token; the table has RLS on with no public policies. Why: the report link is the access control, so no browser query may touch the table.
- Audit scoring, URL safety and tracker detection live in pure functions in `src/lib/compliance-audit-rules.ts` with unit tests (`bunx vitest run`). Why: they are business rules that must stay deterministic and testable separately from the AI review.
- AI-quoted audit evidence is dropped unless it appears in the scanned page text. Why: reports must never show invented quotes.
