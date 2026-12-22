---
name: "TVA Chrono-Terminal"
description: "Retro-industrial dark-mode design system inspired by the Time Variance Authority, pairing CRT-amber and warm cream typography with a custom animated orange clock mascot."
---

## Overview

TVA Chrono-Terminal is a personal timeline and event management system styled as a retro-industrial Time Variance Authority console. Built for focused daily planning, it balances warm CRT-amber glow, deep charcoal surfaces, and crisp tabular telemetry so upcoming appointments, monthly calendars, and live countdowns read at a glance without generic SaaS clutter.

## Colors

The palette is anchored in deep industrial charcoals and warm TVA orange accents, paired with vintage cream ink for effortless readability on dark surfaces.

- **Primary Orange (`#FF6B00`):** Signature TVA amber used for the clock avatar, active timeline markers, and primary calls to action.
- **Bright Orange (`#FF8C00`):** Hover highlights, glowing borders, and active countdown emphasis.
- **Deep Burnt Orange (`#C44B00`):** Pressed states, subtle tinted borders, and secondary warmth.
- **Cream (`#F4E9D8`) & Secondary Text (`#A7A7A7`):** High-contrast warm paper ink for primary headings and muted neutral grey for metadata.
- **Muted Gold (`#C6A56B`):** Brass-instrument accent for TVA classification tags, timestamps, and secondary badges.

```yaml
colors:
  primary: "#FF6B00"
  on-primary: "#151515"
  primary-bright: "#FF8C00"
  primary-deep: "#C44B00"
  primary-container: "#561F00"
  on-primary-container: "#FFDBCC"
  secondary: "#C6A56B"
  on-secondary: "#151515"
  surface: "#151515"
  on-surface: "#F4E9D8"
  surface-container-low: "#202020"
  surface-container: "#292929"
  surface-container-high: "#303030"
  on-surface-variant: "#A7A7A7"
  outline: "#474746"
  outline-variant: "#303030"
  error: "#FF5451"
  on-error: "#151515"
  success: "#4ADE80"
  on-success: "#151515"
  warning: "#FF8C00"
  on-warning: "#151515"
```

## Typography

Three Google Fonts establish the retro-industrial hierarchy: **Orbitron** for futuristic terminal headings and digital countdown readouts, **Space Grotesk** for clean UI labels and event descriptions, and **IBM Plex Mono** for TVA timestamps, priority codes, and tabular telemetry.

```yaml
typography:
  display-lg:
    fontFamily: "Orbitron"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: 1.5px
  display-lg-mobile:
    fontFamily: "Orbitron"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 1px
  headline-lg:
    fontFamily: "Orbitron"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0.75px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Space Grotesk"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
```

## Layout & Spacing

A desktop-first 12-column dashboard grid (`max-width: 1440px`) pairs a collapsible left TVA navigation rail (`240px`) with a central workspace. The main hero row places the Monthly Calendar (`7` columns) beside the Animated Clock Avatar & Live Countdown console (`5` columns), followed by Today's Schedule, Upcoming Events, and Dashboard Statistics below. On tablet and mobile, the sidebar collapses into a slide-out drawer and grids stack into a single vertical column.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through layered charcoal surfaces (`#151515` base -> `#202020` panels -> `#292929` event cards) paired with crisp `1px` borders and restrained amber outer glows (`0 0 24px rgba(255, 107, 0, 0.16)`) reserved for the clock avatar, active calendar day, and primary action button. Gradients are avoided in favor of solid industrial surfaces.

## Shapes

Rounded rectangular hardware-inspired geometry keeps the console approachable while preserving structural precision: `16px` on primary dashboard panels, `12px` on event cards and modals, `8px` on buttons and form inputs, and `9999px` on status pills and the circular clock avatar.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Animations are lightweight and GPU-composited (`transform` and `opacity` only): the clock avatar floats gently, blinks periodically, and shifts its pupils subtly; its orange aura pulses softly; modals and drawers enter with a crisp `220ms` deceleration; and interactive cards lift slightly on hover. All motion respects `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy blends crisp bureaucratic timekeeping terminology ("Sacred Timeline", "Next Appointment", "Your timeline is clear") with direct, helpful action labels ("Add Event", "Save Event", "Mark Completed"). Dates and countdowns always use tabular monospace numerals (`HH : MM : SS`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
