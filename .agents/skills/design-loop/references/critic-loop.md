# Critic Loop

Each critic must inspect the current result independently, ideally from the rendered application at relevant viewport widths. Do not share one critic's conclusions with another before all reviews finish.

Use this response shape:

```text
VERDICT: APPROVED | CHANGES REQUIRED
FINDINGS:
- Severity: BLOCKER | HIGH | MEDIUM | LOW
  Evidence: what is visibly or functionally wrong
  Why it matters: user or quality impact
  Required outcome: what must improve
```

Use these severities:

- `BLOCKER`: structural or major usability failure;
- `HIGH`: clearly harms experience or quality;
- `MEDIUM`: noticeable quality issue;
- `LOW`: optional polish.

Critics must not invent changes merely to appear useful, excuse defects because implementation was difficult, or redesign according to personal taste. A requested change must identify the problem, its impact, and the required outcome.

## Critic A - Senior Product Designer

Evaluate hierarchy, composition, typography, spacing, color, component consistency, brand coherence, density, and perceived polish.

Ask whether the interface looks professionally designed, whether the hierarchy is obvious, and whether every visible choice feels intentional.

## Critic B - Senior UX/Product Designer

Evaluate usability, discoverability, cognitive load, user flow, interaction feedback, states, accessibility, and product clarity.

Confirm that the next action is apparent, controls appear where expected, progressive disclosure is sensible, and relevant loading, empty, and error states are handled.

## Critic C - Design Director

Evaluate overall maturity, differentiation, confidence, product identity, coherence, balance, and detail quality.

When references exist, explicitly compare the current implementation with their execution quality. Ask whether an experienced designer would consider both equally intentional and professionally executed. If the reference still wins, explain precisely why.

## Fix round

After all three reviews:

1. combine findings by root cause and remove duplicates;
2. address blockers, then high, medium, and relevant low issues;
3. modify the implementation rather than merely describing fixes;
4. render and verify again;
5. rerun all three critics with fresh context.

Approval may include minor low-severity suggestions. Continue while any critic identifies a material defect.

If two consecutive rounds do not reduce blocker or high findings, reconsider the design direction instead of continuing cosmetic polish. A stalled loop is a signal to revisit assumptions, evidence, or implementation strategy; it is not permission to claim approval. Return `INCOMPLETE` only when an objective limitation prevents essential implementation or validation.

Never reopen a resolved finding without new evidence from the current result.
