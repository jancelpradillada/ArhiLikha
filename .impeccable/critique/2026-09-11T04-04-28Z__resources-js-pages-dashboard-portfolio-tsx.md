---
target: /dashboard/portfolio page
total_score: 23
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Dashboard\\Portfolio.tsx"
target_fingerprint: "sha256:8d068b5ca804b3fdb4e5280592441097afcff9a6b285daf54e55fb633ef8974e"
target_path: "C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Dashboard\\Portfolio.tsx"
timestamp: 2026-09-11T04-04-28Z
slug: resources-js-pages-dashboard-portfolio-tsx
---
#### Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Save status is transient (3s flash); no sticky status bar when scrolled, no dirty/unsaved changes indicator. |
| 2 | Match System / Real World | 3 | Great role-tailored taxonomy (Personal vs Business), but comma-separated skills input feels outdated. |
| 3 | User Control and Freedom | 2 | No drag-and-drop or up/down project reordering; presets use intrusive native browser `confirm()`. |
| 4 | Consistency and Standards | 2 | High degree of inline style drift (15+ detector alerts for off-ramp typography and non-standard radii). |
| 5 | Error Prevention | 2 | Disabled step tabs (when no template chosen) lack explanatory tooltips; no warning before navigating away with unsaved changes. |
| 6 | Recognition Rather Than Recall | 3 | Live desktop device preview is excellent, but mobile (<1024px) requires toggling an overlay. |
| 7 | Flexibility and Efficiency | 2 | Industry presets provide instant scaffolding, but no keyboard shortcuts (`Cmd+S`) or batch image operations. |
| 8 | Aesthetic and Minimalist Design | 3 | Strong brand dark-mode vibe, but project modal suffers from severe cognitive load (14 stacked fields). |
| 9 | Error Recovery | 2 | Single top-level error string; lacks field-level error mapping or actionable recovery steps. |
| 10 | Help and Documentation | 2 | Informative banner copy, but missing image aspect ratio hints and copywriting character limits. |
| **Total** | | **23/40** | **Acceptable** |

#### Design Specificity Verdict

**LLM assessment**: The portfolio dashboard has strong visual flair and distinctive ArhiLikha branding (violet-indigo glow, dark obsidian surfaces, and industry-tailored presets for Architecture, Tech, and Creative Studios). However, its authoring experience suffers from architectural tension: it is built as a monolithic 1,534-line file relying on arbitrary inline styles (`style={{ ... }}`) rather than the design tokens established in `DESIGN.md`. The editing flow alternates between smooth high-polish touches (the live desktop device preview) and high-friction form interactions (a 14-field un-chunked project modal and comma-separated skills strings).

**Deterministic scan**: The mechanical detector surfaced 15+ style violations in `Portfolio.tsx`, primarily concentrated in arbitrary inline border-radii (`6px`, `14px`), off-ramp font sizes (`13px`, `9px`), and undocumented rgba colors (`rgba(239,68,68,0.1)`, `rgba(0,0,0,0.6)`). These reflect styling drift away from the central Tailwind token system.

#### Overall Impression
The live interactive device preview pane on desktop and the 1-click industry starter presets are standout strengths that inspire confidence. However, the authoring experience is weighed down by excessive cognitive load in the Project modal, absence of dirty-state tracking (users can easily lose work), and lack of project reordering.

#### What's Working
1. **Interactive Real-Time Device Preview**: Having `PortfolioLivePreview` updating in real-time beside the editor creates immediate visual gratification and eliminates guesswork.
2. **Account-Adaptive Taxonomy**: Dynamically pivoting the vocabulary between Business ("Commercial Projects", "Services & Capabilities", "Milestones") and Personal ("Works & Projects", "Skills & Stack", "Experience") reflects thoughtful domain modeling.
3. **1-Click Starter Presets**: Pre-populating full case studies with realistic metrics and testimonials removes the dreaded "blank canvas" intimidation.

#### Priority Issues

- **[P1] Project Editor Cognitive Overload**:
  - *Why it matters*: The Add/Edit Project modal presents 14 vertical input fields in a single un-chunked scrolling column (Title, Subtitle, Client, Year, Metric, Testimonial Quote, Author, Challenge, Process, Result, Link, Tags, Image, Gallery). Users face decision fatigue and frequently skip critical narrative fields.
  - *Fix*: Break the project modal into 3 digestible visual steps/tabs: *1. Overview & Media*, *2. Case Study Story (Challenge, Process, Result)*, and *3. Metrics & Social Proof*.
  - *Suggested command*: `/impeccable layout`

- **[P1] Unsaved Changes Risk & Missing Dirty State**:
  - *Why it matters*: Changes exist only in local React state until the top "Save Portfolio" button is clicked. If a user spends 15 minutes typing detailed project case studies and navigates to another page or refreshes, all work is lost with zero warning.
  - *Fix*: Implement an `isDirty` unsaved changes warning (`beforeunload` hook), add a floating sticky save bar when scrolled down, and add a `Cmd+S` / `Ctrl+S` keyboard shortcut.
  - *Suggested command*: `/impeccable harden`

- **[P1] Inability to Reorder Showcase Projects**:
  - *Why it matters*: Portfolios are heavily dependent on curation order (putting your best project first). Currently, projects display strictly in the order they were inserted, with no up/down buttons or drag-and-drop handles.
  - *Fix*: Add intuitive Up / Down shift controls and visual reorder handles on project cards.
  - *Suggested command*: `/impeccable delight`

- **[P2] Antiquated Skills Input Pattern**:
  - *Why it matters*: Skills are managed via a single text input with comma separation (`skillsInput.split(',')`). Editing, re-ordering, or removing a single skill requires careful cursor positioning inside a long string.
  - *Fix*: Replace the plain string input with an interactive tag chip selector with Enter-to-add, click-to-remove, and recommended skill suggestions.
  - *Suggested command*: `/impeccable clarify`

- **[P2] Design System Token Drift**:
  - *Why it matters*: Over 15 inline style properties bypass `DESIGN.md` tokens with hardcoded font sizes (`13px`, `9px`), radii (`6px`, `14px`), and colors, degrading visual rhythm across different screens.
  - *Fix*: Refactor inline styles into standardized Tailwind utility tokens (`text-xs`, `text-sm`, `rounded-xl`, `rounded-2xl`).
  - *Suggested command*: `/impeccable polish`

#### Persona Red Flags

- **Alex (Impatient Power User)**:
  - Cannot use `Cmd+S` or `Ctrl+S` to save.
  - Cannot drag-and-drop reorder projects or gallery images.
  - Sits through tedious multi-field modal typing with no tab accelerators. High frustration risk.

- **Jordan (Confused First-Timer)**:
  - If no template is selected yet, builder tabs 2–5 are dimmed at 40% opacity with no click response and no tooltip explaining why they are locked.
  - Overwhelmed by the 14-field modal for a single project.

- **Casey (Distracted Mobile User)**:
  - On screens under 1024px, the live preview is completely hidden, forcing blind editing until opening a full-screen overlay.
  - Editing long textareas on mobile pushes the save button far off-screen with no sticky mobile action bar.

#### Minor Observations
- Presets trigger native browser `confirm()` dialogs, which feel clunky compared to custom themed modal alerts.
- Image uploads lack recommended aspect ratio or resolution guidance (e.g., "Recommended 16:9, min 1200x675px").
- The draft mode warning banner and preset notification banner stack awkwardly at the top of the canvas.

#### Questions to Consider
- What if project creation felt like a visual storytelling wizard rather than a database form?
- What if the live device preview on desktop allowed clicking directly on an element in the phone frame to jump straight to that editing tab?
