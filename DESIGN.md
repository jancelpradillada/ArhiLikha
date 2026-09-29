---
name: ArhiLikha
description: Premium NFC Business Card & Digital Portfolio Suite
colors:
  primary: "#8b5cf6"
  primary-hover: "#7c3aed"
  primary-deep: "#6d28d9"
  accent-indigo: "#4f46e5"
  accent-pink: "#db2777"
  neutral-bg: "#07091d"
  neutral-surface: "#0d1030"
  neutral-card: "#090d22"
  text-primary: "#ffffff"
  text-secondary: "rgba(255, 255, 255, 0.7)"
  text-muted: "rgba(255, 255, 255, 0.5)"
  border-glass: "rgba(255, 255, 255, 0.1)"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 900
    lineHeight: "1.1"
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: "1.2"
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: "1.3"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.5"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.05em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  input-field:
    backgroundColor: "rgba(255, 255, 255, 0.05)"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card-container:
    backgroundColor: "{colors.neutral-card}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: ArhiLikha

## Overview

**Creative North Star: "The Luminescent Glass Sanctum"**

ArhiLikha's design system establishes a high-end, immersive dark-mode aesthetic for physical NFC business card management and live digital portfolios. Built around deep nocturnal base tones (`#07091d` and `#0d1030`), the interface illuminates key interactive touchpoints with ambient radial glows (`violet-600/20` and `pink-600/15`), crisp glassmorphism cards (`glass-strong`), and refined typography.

The visual language combines precision and restraint: controls feel crisp, input states give clear luminescent feedback, and cards organize dense analytics and portfolio customization options without visual clutter.

**Key Characteristics:**
- **Luminescent Dark Mode**: Deep midnight background surfaces contrasted against radiant violet and indigo accents.
- **Tonal Layering & Depth**: Multi-layered background cards (`#090d22`) elevated with subtle white border strokes (`rgba(255,255,255,0.08)`) and ambient shadow glows.
- **Crisp & Refrained Controls**: Precise input strokes, smooth hover state transitions, and high-visibility focus rings (`focus:ring-violet-500/50`).

---

## Colors

The palette balances dark neutral canvases with deliberate, vibrant violet-to-indigo gradients for actions and highlights.

### Primary
- **Vibrant Violet Accent** (`#8b5cf6` / `violet-500`): Primary interactive accent for call-to-action buttons, active navigation indicators, and key focus rings.
- **Deep Purple Hover** (`#7c3aed` / `violet-600`): Hover and active states for primary buttons and interactive links.

### Secondary
- **Indigo Shadow Gradient** (`#4f46e5` / `indigo-600`): Secondary gradient stop used in brand badges, glowing buttons, and ambient background blurs.

### Tertiary
- **Magenta Pink Flare** (`#db2777` / `pink-600`): Ambient accent used in subtle background lighting and status indicators.

### Neutral
- **Midnight Canvas** (`#07091d`): Deepest background canvas for full-screen viewports.
- **Surface Elevation** (`#0d1030`): Container background for sidebars, navigation bars, and top bars.
- **Card Background** (`#090d22`): Secondary surface container for cards, tables, and modal dialogs.
- **Glass Stroke** (`rgba(255, 255, 255, 0.08)`): Subtle 1px border stroke defining card boundaries and field outlines.

### Named Rules
**The Rarity of Violet Rule.** Primary violet accents are used on ≤15% of any screen surface. Its rarity ensures that actions and key metrics command immediate attention.

---

## Typography

**Display Font:** Inter, system-ui, sans-serif  
**Body Font:** Inter, system-ui, sans-serif  
**Label/Mono Font:** JetBrains Mono, monospace (for technical data, QR codes, and IDs)

**Character:** Clean, highly legible geometric sans-serif pairing with heavy display weights (`font-black`) for titles and balanced medium/regular weights for body copy.

### Hierarchy
- **Display** (font-black, `clamp(2rem, 5vw, 3.5rem)`, line-height 1.1): Hero marketing headers and primary landing page titles.
- **Headline** (font-black, `1.75rem`, line-height 1.2): Section titles and modal headers ("Welcome Back", "Create an Account").
- **Title** (font-bold, `1.25rem`, line-height 1.3): Card titles, widget headings, and navigation labels.
- **Body** (font-normal, `0.875rem`, line-height 1.5): Form input text, description copy, and table cell data. Max line length: 65–75ch.
- **Label** (font-semibold, `0.75rem`, letter-spacing 0.05em, uppercase): Field labels, badge tags, and secondary metadata.

---

## Layout

- **Max Container Width**: `max-w-7xl` (`1280px`) centered with `px-6` horizontal padding.
- **Grid System**: 12-column grid for dashboard analytics (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`).
- **Responsive Table-to-Card Conversion**: On mobile viewports (`<768px`), data tables convert to stacked card layouts (`.responsive-table`) with uppercase data-label headers.

---

## Elevation & Depth

Surfaces use a hybrid model of **tonal layering** and **soft ambient shadows**. Backgrounds step down in lightness (`#07091d` canvas → `#0d1030` sidebar → `#090d22` card), framed by 1px glass strokes (`rgba(255,255,255,0.08)`) and diffuse shadow glows (`shadow-lg shadow-violet-600/25`).

### Shadow Vocabulary
- **Control Glow** (`0 10px 25px -5px rgba(124, 58, 237, 0.3)`): Used on primary action buttons and CTA elements.
- **Card Shadow** (`0 20px 40px -15px rgba(0, 0, 0, 0.5)`): Ambient drop shadow for floating glass containers and modals.

---

## Shapes

- **Primary Cards**: `rounded-3xl` (`24px`) for main auth cards and feature highlight containers.
- **Interactive Inputs & Buttons**: `rounded-xl` (`12px`) for text inputs, select boxes, and primary buttons.
- **Badges & Tags**: `rounded-full` for status indicators and pill tags.

---

## Components

### Buttons
- **Shape:** `rounded-xl` (12px)
- **Primary:** `bg-violet-600 text-white font-semibold shadow-lg shadow-violet-600/25 hover:bg-violet-500`
- **Secondary:** `bg-white/5 border border-white/10 text-white hover:bg-white/10`
- **Hover / Focus:** `transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500/50`

### Inputs / Fields
- **Style:** `bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30`
- **Focus:** `focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50`
- **Error:** `border-red-500/50 text-red-400`

### Cards / Containers
- **Corner Style:** `rounded-3xl` (24px)
- **Background:** `glass-strong` with `rgba(255, 255, 255, 0.05)` backdrop blur.
- **Border:** `1px solid rgba(255, 255, 255, 0.08)`

---

## Do's and Don'ts

### Do:
- **Do** use `bg-white/5` with `border border-white/10` for dark-mode form fields.
- **Do** include show/hide password toggles on password inputs.
- **Do** maintain a minimum `44x44px` touch target size for mobile interactive links.

### Don't:
- **Don't** use solid bright white backgrounds for card containers.
- **Don't** use generic red/green text without styled dark-mode background banners (`bg-emerald-500/10`).
- **Don't** clutter screens with duplicate primary action buttons.
