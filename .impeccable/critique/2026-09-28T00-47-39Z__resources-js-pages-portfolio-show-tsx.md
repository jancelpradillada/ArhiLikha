---
target: portfolio
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 2
target_identity: "file:C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Portfolio\\Show.tsx"
target_fingerprint: "sha256:9cb4479f7cc81176ace6a8d7846032cf2a13ae3ada539c251ced1d60417cd9ad"
target_path: "C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Portfolio\\Show.tsx"
timestamp: 2026-09-28T00-47-39Z
slug: resources-js-pages-portfolio-show-tsx
---
### Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Tag filters and tab switches show states; image and modal loading lack progressive indicators. |
| 2 | Match System / Real World | 4 | Digital showcase, masonry grids, and project case studies follow natural portfolio paradigms. |
| 3 | User Control and Freedom | 2 | Modals dismiss cleanly, but floating dock triggers hard browser reloads rather than SPA navigation. |
| 4 | Consistency and Standards | 2 | 364 token deviations (172 off-palette colors, 118 non-standard font sizes, 72 arbitrary radii). |
| 5 | Error Prevention | 3 | Under-construction fallback handles missing portfolios; contact CTAs handle missing links safely. |
| 6 | Recognition Rather Than Recall | 3 | Project cards and tags are clear; dock icons lack labels for inactive tabs. |
| 7 | Flexibility and Efficiency | n/a | Experience surface (visitor showcase / portfolio gallery, not productivity editor). |
| 8 | Aesthetic and Minimalist Design | 2 | Over-decoration: neon halos, glowing drop shadows, and infinite marquees compete with work artifacts. |
| 9 | Error Recovery | 3 | Clear under-construction fallback with back button; image error fallbacks. |
| 10 | Help and Documentation | n/a | Experience surface (creative showcase requires no user manuals). |
| **Total** | | **22/32** | **Needs Polish** |

### Design Specificity Verdict
- **LLM Assessment**: Rich portfolio architecture with support for Enterprise firms, sub-account team members, and solo creators. However, the interface currently competes with the work it is trying to showcase due to aggressive neon gradients, multi-layer glowing halos, and arbitrary inline styles.
- **Deterministic Scan**: 364 findings (2 Font outside DESIGN.md warnings, 172 Color outside DESIGN.md advisories, 118 Font size outside DESIGN.md advisories, 72 Radius outside DESIGN.md advisories).
- **Visual Overlays**: CLI scan only.

### Priority Issues
- **[P1] Atmospheric Clutter Competing with Work**: Multi-color ambient halos, heavy drop shadows, and animated marquees draw focus away from project media.
- **[P1] Massive Token Drift (364 Deviations)**: 118 off-ramp font sizes and 72 arbitrary radii override DESIGN.md, causing inconsistent spatial rhythm.
- **[P2] Hard Page Reloads in Floating Dock**: Navigation back to Profile or Store uses window.location.href instead of Inertia Link.
- **[P2] Filter Bar & Interaction Polish**: Tag pills use raw inline styles without fluid micro-interactions.

### Persona Red Flags
- **Maya (Creative Director / Potential Client)**: Looking for high-end craft and architectural restraint. Finds the bright multi-colored halos distracting and feels the portfolio looks like a template rather than bespoke studio software.
- **Ethan (Mobile Visitor on 4G)**: Experiences frame drops from multiple glowing backdrop blurs and jarring white-flash reloads when tapping the dock back to the profile.
