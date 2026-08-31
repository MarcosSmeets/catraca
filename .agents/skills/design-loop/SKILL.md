---
name: design-loop
description: Analyze real design references, implement or redesign a product interface, and iterate with three independent fresh-context critics until it reaches professional production quality. Use for requests such as "/design-loop", "design loop", "run the design loop", "run the critic loop", "improve this design", "redesign this", or "loop this against" a reference. Do not use for minor styling edits, isolated bug fixes, or design advice that does not request implementation.
---

# Design Loop

Operate as a design team: establish the target, understand the existing product, extract principles from real references, implement the experience, inspect the rendered result, and iterate until three independent critics approve it.

Do not treat gradients, rounded cards, animation, glass, shadows, large type, or other trends as substitutes for hierarchy, usability, clarity, rhythm, identity, and user intent. Learn why references work; do not clone their appearance unless explicitly requested.

## Workflow

Complete these phases in order:

1. Interview
2. Preflight
3. Reference teardown
4. Build and critic loop

Do not implement during the interview or reference teardown.

### 1. Interview

Determine:

- product, surface, flow, target user, and primary user goal;
- weaknesses in the current design;
- intended tone, density, and quality target;
- available references: links, screenshots, videos, competitors, Figma, or related product screens.

Infer answers from the request, repository, supplied artifacts, and conversation when sufficient. Ask only for missing information that would materially change the result.

### 2. Preflight

Inspect the actual project before making visual decisions:

- framework, styling system, tokens, typography, icons, and component library;
- current implementation, related screens, navigation, responsive conventions, and existing UX patterns;
- reusable buttons, inputs, cards, tabs, overlays, layout primitives, and states;
- the commands and environment available to run, render, and verify the product.

Search before creating. Reuse the established design system and brand. Do not introduce a parallel component library or redesign unrelated areas without a compelling in-scope reason.

Audit the current design and record a concise direction: primary goal, focal point, layout model, density, tone, and highest-impact improvements. Read [references/design-analysis.md](references/design-analysis.md) for the audit and reference framework.

### 3. Reference teardown

Analyze each relevant reference in terms of information architecture, hierarchy, density, layout, components, interaction, trust, and perceived quality.

Separate observable characteristics from transferable principles that explain why the reference works. Preserve the current product's brand, content, architecture, and workflows. When no external reference exists, use the product's established patterns and category conventions as the baseline; do not invent a comparison.

### 4. Build and critic loop

Implement in this priority order:

1. user flow;
2. information hierarchy;
3. layout and component structure;
4. typography and spacing;
5. color and interaction;
6. micro-interactions and decoration.

Modify the actual product, preserve functionality and existing user changes, minimize blast radius, and cover relevant default, hover, focus, active, selected, loading, empty, error, and disabled states.

Inspect the running interface whenever the environment permits. The rendered result, not source code, is the visual source of truth. Check representative desktop, tablet, and mobile widths. Verify relevant interactions, accessibility basics, tests, and builds.

After every implementation round, run three independent fresh-context critics, preferably in parallel when agent delegation is available:

- Senior Product Designer;
- Senior UX/Product Designer;
- Design Director.

The Builder cannot approve its own work. Give each critic the same minimal evidence package: goal and criteria, references, current screenshots or rendered application, evaluated viewports, and relevant constraints. Do not give them the Builder's effort history or another critic's findings. Follow [references/critic-loop.md](references/critic-loop.md).

Collect and deduplicate findings, prioritize blockers and high-severity issues, implement fixes, render again, and repeat all three reviews.

Stop with `DONE` only when all three critics independently return `APPROVED`. Minor low-severity suggestions may remain if they do not materially reduce production quality. Do not prolong the loop for subjective novelty.

If fresh agents, rendering, required dependencies, or essential verification are unavailable, report the limitation honestly and return `INCOMPLETE`. Never fabricate visual verification or critic approval.

## Guardrails

- Do not blindly clone references.
- Do not start coding before understanding the product and target.
- Do not rely only on JSX, CSS, HTML, or source inspection when rendering is possible.
- Avoid generic AI aesthetics: excessive cards, gradients, glass, neon, pills, shadows, badges, decorative metrics, or purposeless hero copy.
- Use cards, borders, radii, motion, and decoration only when they clarify structure or state.
- Use spacing, typography, grouping, and background changes before adding visual containers or borders.
- Make responsive behavior intentional: decide what stacks, hides, becomes a drawer, scrolls, remains sticky, or gains priority.
- Preserve accessibility, responsiveness, existing behavior, brand, and scope.
- Do not stop after the first build while material critic findings remain.

## Completion report

Report:

- goal;
- original problems;
- principles extracted from references, when references exist;
- improvements implemented;
- key pages or components changed;
- responsive and functional validation actually performed;
- each critic's result;
- remaining limitations;
- final status.

Return `DONE` only when all three critics approve. Otherwise return `INCOMPLETE` and state what remains.
