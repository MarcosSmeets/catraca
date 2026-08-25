---
name: Catraca
description: A fast, energetic dark-first system for Brazilian sports discovery, ticketing, and event operations.
colors:
  magenta-catraca: "oklch(0.64 0.22 5)"
  magenta-catraca-hover: "oklch(0.69 0.22 5)"
  magenta-catraca-pressed: "oklch(0.58 0.22 5)"
  magenta-catraca-soft: "oklch(0.64 0.22 5 / 0.14)"
  magenta-catraca-border: "oklch(0.64 0.22 5 / 0.35)"
  noite-estadio: "oklch(0.14 0.008 300)"
  noite-estadio-raised: "oklch(0.17 0.008 300)"
  noite-estadio-card: "oklch(0.20 0.009 300)"
  noite-estadio-hover: "oklch(0.24 0.010 300)"
  noite-estadio-emphasis: "oklch(0.28 0.011 300)"
  line-subtle: "oklch(1 0 0 / 0.08)"
  line-strong: "oklch(1 0 0 / 0.14)"
  text-primary: "oklch(0.98 0.003 300)"
  text-secondary: "oklch(0.78 0.006 300)"
  text-muted: "oklch(0.58 0.008 300)"
  text-disabled: "oklch(0.42 0.010 300)"
  success: "oklch(0.72 0.17 150)"
  warning: "oklch(0.78 0.16 80)"
  danger: "oklch(0.66 0.21 25)"
  info: "oklch(0.72 0.15 240)"
  football: "oklch(0.74 0.18 145)"
  basketball: "oklch(0.76 0.17 65)"
  volleyball: "oklch(0.72 0.15 235)"
  futsal: "oklch(0.72 0.17 35)"
  tennis: "oklch(0.84 0.18 110)"
  swimming: "oklch(0.78 0.13 200)"
typography:
  display:
    fontFamily: "Oswald, Bebas Neue, Impact, sans-serif"
    fontSize: "clamp(48px, 8vw, 96px)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Oswald, Bebas Neue, Impact, sans-serif"
    fontSize: "48px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Oswald, Bebas Neue, Impact, sans-serif"
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "0.02em"
  body:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
  16: "64px"
  20: "80px"
  24: "96px"
components:
  button-primary:
    backgroundColor: "{colors.magenta-catraca}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.magenta-catraca-hover}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  button-secondary:
    backgroundColor: "{colors.noite-estadio-hover}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  input-default:
    backgroundColor: "{colors.noite-estadio-raised}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  badge-default:
    backgroundColor: "{colors.noite-estadio-hover}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "22px"
  card-default:
    backgroundColor: "{colors.noite-estadio-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: Catraca

## Overview

**Creative North Star: "A Central da Arquibancada"**

Catraca combines three facets of Brazilian matchday culture: the collective energy of the stands, the precision of a live operations room, and the immediate impact of a night-game poster. The interface is dark-first, energetic, and confident. It should feel alive without becoming chaotic, and operational without becoming sterile.

Large condensed headlines and sharp data labels create pace; deep tonal surfaces keep dense ticketing and admin workflows legible; Magenta Catraca marks action, identity, and live attention. Multi-sport colors give events local character without competing with the brand. Components feel fast and energetic through compact proportions, decisive contrast, and short physical state changes.

**Key Characteristics:**

- Dark stadium atmosphere with crisp, layered surfaces.
- Condensed uppercase display typography paired with highly legible body copy.
- Magenta reserved for brand, primary action, active state, and urgent attention.
- Sport colors used as contextual signals rather than alternate brand colors.
- Dense operational clarity balanced with bold public-facing moments.
- Fast motion and tactile state changes that never delay the task.

## Colors

The palette pairs the near-black violet cast of **Noite de Estádio** with the vivid, warm **Magenta Catraca**, then uses disciplined semantic and sport accents for fast scanning.

### Primary

- **Magenta Catraca:** The singular brand accent for primary calls to action, active navigation, selected seats, focus treatments, and featured moments. Its hover, pressed, soft-fill, and border variants preserve clear state hierarchy.

### Secondary

- **Sport Signals:** Football green, basketball orange, volleyball blue, futsal red-orange, tennis lime, and swimming cyan identify event context. Use them in badges, iconography, soft gradients, and data marks—not as competing page-wide themes.

### Tertiary

- **Operational Signals:** Success, warning, danger, and information colors communicate system status, validation, availability, and risk. Keep their meaning stable across buyer and organizer surfaces.

### Neutral

- **Noite de Estádio:** The foundational app background, extending through four progressively lighter layers for raised surfaces, cards, inputs, hover states, and emphasized dividers.
- **Stadium Light:** Four text strengths separate primary content, supporting copy, metadata, and disabled information.
- **Floodlight Lines:** Low-opacity white borders define surfaces without breaking the dark field into boxes.

### Named Rules

**The One Magenta Rule.** Magenta Catraca is the only global brand accent; sport and semantic colors must retain contextual meaning.

**The Dark Field Rule.** Build depth by stepping through the Noite de Estádio surface scale before introducing a shadow.

**The Context Color Rule.** A sport color may identify an event or category, but it must not recolor global navigation or primary product actions.

## Typography

**Display Font:** Oswald (with Bebas Neue, Impact, and sans-serif fallbacks)

**Body Font:** Manrope (with system sans-serif fallbacks)
**Label/Mono Font:** JetBrains Mono (with a system monospace fallback)

**Character:** The pairing behaves like a match poster over a modern control surface. Oswald supplies compressed, emphatic energy; Manrope keeps purchasing and operations humane; JetBrains Mono makes dates, prices, codes, and metrics feel exact.

### Hierarchy

- **Display** (500, fluid 48–96px and larger on hero surfaces, 0.95): Hero statements, team matchups, and major profile or campaign moments; uppercase by default.
- **Headline** (500, 48px, 1): Page and section anchors; uppercase with restrained tracking.
- **Title** (500, 26px, 1.05): Cards, panels, and compact feature headings.
- **Body** (400, 15px, 1.5): Instructions, descriptions, form copy, and transactional content.
- **Label** (600, 11px, 0.08em, uppercase): Field labels, badges, eyebrow text, and compact actions.
- **Data** (400, 13px, tabular where applicable): Times, prices, order references, keyboard shortcuts, and operational metrics.

### Named Rules

**The Poster-and-Control Rule.** Use Oswald to announce, Manrope to explain, and JetBrains Mono to verify.

**The Uppercase Boundary Rule.** Uppercase belongs to display, labels, navigation, and compact metadata—not paragraphs or long instructions.

## Layout

The system follows a 4px spacing grid with a practical rhythm centered on 8, 12, 16, 24, and 32px. Public content typically sits inside a centered 1280px container; focused account and ticket surfaces narrow to roughly 840–1100px. Wide layouts use responsive grids, while dense admin tables and KPI groups collapse progressively rather than simply shrinking.

Public surfaces are mobile-first. Event grids begin as one column, grow to flexible card grids from 640px, and unlock more dramatic hero scale and whitespace around 768px. The desktop header gives way to a fixed four-item bottom navigation at 640px and below, with safe-area padding. Forms and two-column detail layouts stack between 600px and 1000px according to content pressure.

**The Matchday Rhythm Rule.** Use tighter spacing inside task clusters and larger 32–64px breaks between narrative or operational sections.

**The Collapse-with-Intent Rule.** On mobile, change topology—tables become stacked records, sidebars become flows, and navigation moves to the bottom—rather than compressing desktop geometry.

## Elevation & Depth

Depth is layered. Most hierarchy comes from the five Noite de Estádio tonal surfaces and subtle borders; shadows are selective reinforcement for primary actions, floating overlays, elevated dialogs, and emphasized interactive states. Sticky navigation uses translucent dark surfaces with saturation and blur to remain connected to content beneath it.

### Shadow Vocabulary

- **Contact:** A tight one-pixel shadow grounds small raised elements and controls.
- **Raised:** A compact two-part shadow supports menus, cards that must detach, and medium overlays.
- **Floating:** A broad, dark shadow separates dialogs and high-priority floating regions.
- **Magenta Energy:** A magenta-tinted glow belongs to primary actions and exceptional focus, never ordinary containers.

### Named Rules

**The Layer-Before-Shadow Rule.** Move one step up the dark surface scale before adding elevation; shadow is a response to importance or state, not the default card treatment.

## Shapes

The form language is rounded and fast rather than soft or playful. Cards and major containers use confident 16px corners; fields use 12px; compact controls and keyboard hints use 4–8px. Buttons, badges, avatars, and filter controls use the pill radius. One-pixel low-contrast borders carry most structural separation, while dashed borders are reserved for ticket perforation, demo states, or intentional emptiness.

Clipped cards, media panels, and ticket rows preserve strong rectangular silhouettes. Circular shapes are functional—avatars, dots, and status markers—not decoration.

## Components

### Buttons

Fast, energetic controls with strong silhouettes and immediate state feedback.

- **Shape:** Fully pill-shaped, with 34px, 44px, and 52px heights for small, default, and large actions.
- **Primary:** Magenta Catraca with white text, medium-weight Manrope, and a restrained magenta energy shadow.
- **Hover / Focus:** The primary brightens; secondary and ghost actions step one tonal surface lighter. Active state moves down 1px. State transitions complete in 120–200ms.
- **Secondary / Ghost:** Secondary uses a raised dark fill and subtle border; ghost remains transparent until hover.
- **Disabled:** Reduce opacity, remove shadow, and return the fill and text to neutral layers.

### Chips

- **Style:** Compact 22px pills with uppercase labels, strong weight, and 0.08em tracking.
- **State:** Default chips use a raised neutral surface; brand, semantic, and sport variants pair a soft fill with a solid contextual foreground. Ghost chips use only the stronger subtle border.

### Cards / Containers

- **Corner Style:** Confident 16px corners for canonical cards; 12px for compact panels and 24px for exceptional celebratory surfaces.
- **Background:** The card layer of Noite de Estádio on the foundational background.
- **Shadow Strategy:** Flat at rest; tonal lift, border strengthening, or a 2px upward movement signals interaction.
- **Border:** One-pixel Floodlight Line; interactive cards strengthen the line on hover.
- **Internal Padding:** Usually 16–24px, with 12–16px gaps between compact children.

### Inputs / Fields

- **Style:** 44px dark raised field, 12px corners, 16px horizontal padding, and a subtle border. Labels are uppercase and compact.
- **Focus:** Move to the card surface, tint the border magenta, and add a 3px soft-magenta focus halo.
- **Error / Disabled:** Error switches the border to danger; placeholders and disabled content use the lowest text strengths.

### Navigation

Desktop navigation sits on a translucent Noite de Estádio bar with blur and a subtle bottom border. Links are compact uppercase Manrope; inactive items use secondary text and active items use Magenta Catraca. On mobile, navigation becomes a fixed four-item bottom bar with icons above 10px labels; the active icon gains both magenta color and a heavier stroke.

### Event Card

The signature public card combines a sport-tinted media field, contextual chips, condensed matchup typography, precise date and price data, and a clear magenta action. It lifts 2px and strengthens its border on hover. Sport color remains inside the event context; the final action stays globally branded.

### Ticket Row

Ticket rows use clipped card geometry and dashed separators to suggest a physical ticket without imitating paper. Mobile rows stack media, ticket facts, and QR access; desktop rows form a three-column strip. Featured tickets receive a magenta-tinted border, not a full recolor.

## Do's and Don'ts

### Do:

- **Do** combine poster-scale Oswald headlines with calm Manrope explanation and precise JetBrains Mono data.
- **Do** build dark hierarchy through the established surface scale and one-pixel borders.
- **Do** reserve Magenta Catraca for brand, primary action, focus, selection, and active navigation.
- **Do** use sport colors to make event discovery faster and more expressive within event context.
- **Do** keep interactions fast, with 120–200ms state transitions and small physical movements.
- **Do** change layout topology at mobile breakpoints so buying, scanning, and administration remain usable.

### Don't:

- **Don't** let sport colors replace Magenta Catraca as the global action color.
- **Don't** apply persistent heavy shadows to every card; tonal layering is the default depth mechanism.
- **Don't** use condensed uppercase typography for paragraphs, instructions, or error explanations.
- **Don't** crowd bold poster moments into dense operational tables; preserve the distinction between announcement and control.
- **Don't** introduce soft pastel, paper-like, or generic light-dashboard surfaces into the dark-first system without an explicit redesign decision.
- **Don't** add slow, decorative motion that delays ticket purchase, scanning, or administrative tasks.
