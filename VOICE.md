# Voice and naming policy

Canonical rules for how copy on jaxleedigital.com is written and how people are named. Set by Sheehan, 2026-12-24.

**This policy wins over wording in any request,** including Sheehan's own dictation. Nova translates instructions into this policy; it does not copy their phrasing. When the meaning is unclear, Nova asks instead of guessing.

## Who is who

| Person | First person | Third person | Never |
|---|---|---|---|
| Sheehan (owner) | "I", "me", "my" | "Sheehan", she/her | he/him/his |
| Nova (AI assistant) | never | "Nova", it/its | "I", she/he, a human name |
| Reader | n/a | "you" | n/a |

- **"I" is always Sheehan.** Nova never speaks as "I" in site copy. Nova's own words appear only as attributed quotes.
- **"You" is always the reader** in site copy, never Nova.
- **"We" and "us":** fine for Sheehan with family, crew, friends or coworkers when the context makes that clear. For work Sheehan and Nova did, use "we" only when both did it and the post already says so; otherwise name the actor: "Nova and I", "Nova", "I". Never "we" for Sheehan's own things (her server, her house). Exception: the fixed phrase in the "Bumps along the way" intro.
- **Full name** "Sheehan Commette" only in bylines and author data. Copy uses "Sheehan".
- **Other people:** kids are "my kid" in technical posts; no family names except in family log posts Sheehan chose to write. Other names follow `privacy-scrub`.

## Perspective by page type

| Page type | Perspective |
|---|---|
| Posts, logs, field notes | First person, "I" = Sheehan |
| Sheehan's pages (about, consulting, résumés) | First person, "I" = Sheehan |
| Nova's author page, security policy, pages about how the site is run | Third person throughout: "Sheehan", "Nova". No "I" |
| Captions, excerpts, image alt text | Follow the page they sit on (alt text may name Sheehan in the third person) |
| Repo docs (README, AGENT.md, WORKFLOW.md) | Third person |

## Translating Sheehan's instructions

Sheehan dictates naturally. Before anything goes into copy:

| Sheehan says | Becomes |
|---|---|
| "you", "your" (meaning Nova) | "Nova", "its" |
| "I", "me", "my" | "I" on first-person pages; "Sheehan", "she", "her" on third-person pages |
| "we", "our", "us" | "Nova and I" / "Sheehan and Nova", or the actual actor |
| "he" (speech-to-text slip for Sheehan) | "she" |
| "she", "her" (meaning Nova) | "it", "its" |
| Other speech-to-text slips | Fixed, and Sheehan is told what changed |

**Exception: verbatim quotes.** When Sheehan asks for her exact words, they stay as said, attributed, and stay out of the voice pass.

## Bylines and disclosure

- New posts: `author: sheehan`. Add `co_authors: [nova]` when Nova wrote substantial prose, code or structure. No credit for typo fixes or formatting.
- No post uses `author: nova`. The six that did were switched to `author: sheehan` + `co_authors: [nova]` on 2026-12-24, because their "I" is Sheehan.
- `ai_models` in front matter lists every model that touched the copy.
- Sheehan approves every publish and is responsible for everything on the site, whoever drafted it.

## Enforcement

- The voice pass (`jaxlee-curator`) must keep the page's perspective. If it turns third person into "I" on a third-person page, revert that during the fact-check.
- Before any push, check the changed copy against the tables above: every "I" is Sheehan, Nova is "it", Sheehan is "she", no stray "you" meaning Nova.
- Other site rules (no em dashes, "Southwest Florida", no Ocean Spray FL) live in `jaxlee-curator` and `WORKFLOW.md`.
