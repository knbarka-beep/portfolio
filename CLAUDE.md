@AGENTS.md

# Portfolio site: rules for this repo

Knut Barka's portfolio: a web CV as the start page and one page per project (variance-cockpit, startup-runway, aml-queue), in English, Danish and Norwegian bokmål. Knut is an economics student, not a developer, so every technical choice must be simple enough for him to explain in an interview.

Write code, docs and commits in British English, the same English as the site. Record every self-made choice in `docs/decisions.md` (what, why, alternative), so Knut can explain it later.

## Hard rules

- The sibling project repos are read-only from here, because each is its own project and this site only copies from them (deny rule).
- Commit with the GitHub noreply address only, so no private address ends up in the git history (`tests/privacy.test.mjs`).
- The CV PDF must never be committed, copied into `public/`, bundled or logged, because it is only for people with the passcode (`tests/pdf.test.mjs`).
- No phone number or email address on the site or in the repo, because both are public and get harvested (`tests/privacy.test.mjs`).
- Ria Financial Services is named only in Experience, and the KYC job never appears on project pages, so nobody thinks the AML project uses anything from that job (`tests/content.test.mjs`).
- Never publish copies of course assignments (files, reports, code or excerpts), because a copy could be reused by other students and is not needed to show the course; a CV line in Education describing them is fine.
- Skill levels exactly as on the CV, because an interviewer can test them (`tests/content.test.mjs`).
- Every number on a project page comes from that project's README, case sheet or docs and is listed in `docs/numbers.md`, so Knut can show where it comes from (`tests/numbers.test.mjs`). No invented results, users or time saved, because an interviewer may ask for proof.
- Text in all three languages uses short sentences and plain words, with no hype, filler, rhetorical lists of three or "I am excited to", because it should sound like Knut and not like an advert; no em dashes, which read as machine-written (`tests/content.test.mjs` catches dashes and a banned-word list).
- English is British English and numbers and dates are European (1.234,56, 31.12.2026, Sep 2026), because the readers are in Europe.
- Norwegian is bokmål, never nynorsk, and Danish is standard Danish, because that is what most employers there write.
- Project names, dashboard labels and quoted UI text stay in English in all languages, so they match what the visitor sees in the dashboards.
- No analytics and no cookies, because the privacy page says so (`tests/privacy.test.mjs`).
- The CV passcode lives only in the `CV_PASSCODE` environment variable in Vercel, never in the repo, the browser bundle or a log, because anyone who reads it can download the CV.
- Never push, create a remote or deploy unless Knut is present and has said yes in that session, because it publishes under his name (ask rules for `git push` and `vercel`).

## Before saying something is done

Run `node scripts/check.mjs` and say what ran and the result; a Stop hook also runs it (`.claude/hooks/stop-check.mjs` says when).
