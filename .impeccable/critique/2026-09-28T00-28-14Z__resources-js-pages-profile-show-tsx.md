---
target: public profile
total_score: 23
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 2
target_identity: "file:C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Profile\\Show.tsx"
target_fingerprint: "sha256:6a17aae9d1351ac3e9fe4a8761adca98ccb93c08cfbf6b301bbd5ce32bcd423f"
target_path: "C:\\xampp\\htdocs\\arhilikhaph\\resources\\js\\Pages\\Profile\\Show.tsx"
timestamp: 2026-09-28T00-28-14Z
slug: resources-js-pages-profile-show-tsx
---
### Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Toast feedback is clear, but geo-permission and saving indicators lack prominence. |
| 2 | Match System / Real World | 4 | Physical NFC card to digital business card metaphor is intuitive and familiar. |
| 3 | User Control and Freedom | 3 | Modals close easily; however, portfolio tab triggers hard window reload instead of SPA. |
| 4 | Consistency and Standards | 2 | 130 design token deviations (54 off-ramp font sizes, divergent fonts vs DESIGN.md). |
| 5 | Error Prevention | 3 | Required form inputs validated; network follow actions guarded with loading state. |
| 6 | Recognition Rather Than Recall | 3 | Floating dock hides inactive tab labels, forcing icon recognition. |
| 7 | Flexibility and Efficiency | n/a | Persuade/Experience surface (digital NFC card for visitors, not repetitive productivity tool). |
| 8 | Aesthetic and Minimalist Design | 2 | Sensory overload: 3 aurora orbs, dot mesh, 3D tilt, and 5 clashing CTA neon accents. |
| 9 | Error Recovery | 3 | Inline error messages on lead capture form and toast fallbacks. |
| 10 | Help and Documentation | n/a | Persuade/Experience surface (single-purpose digital card does not require user manuals). |
| **Total** | | **23/32** | **Needs Polish** |

### Design Specificity Verdict
- **LLM Assessment**: High ambition but burdened by generic Web3 / AI SaaS design tropes. The multi-orb aurora, dot mesh, and 3D mouse tilt detract from ArhiLikha's distinct 'Luminescent Glass Sanctum' identity.
- **Deterministic Scan**: 130 findings (2 Overused Font warnings, 8 AI Color Palette warnings, 3 Font outside DESIGN.md warnings, 48 Color outside DESIGN.md advisories, 54 Font size outside DESIGN.md advisories, 15 Radius outside DESIGN.md advisories).
- **Visual Overlays**: CLI scan only (overlay injection not active in static pass).

### Priority Issues
- **[P1] Design System Token Drift**: 130 detector violations bypass DESIGN.md (54 non-standard font sizes, ad-hoc font families, and erratic border radii).
- **[P1] Atmospheric Noise & 3D Tilt**: Three animated aurora orbs and 3D perspective tilt cause visual distraction and GPU overhead on mobile devices.
- **[P2] Clashing CTA Color Palette**: Emerald, dark slate, amber, violet, and fuchsia buttons compete simultaneously for visual attention.
- **[P2] Dock Navigation Inconsistency**: Tab switching between Profile and Store is instant, but Portfolio forces a hard full-page browser reload.

### Persona Red Flags
- **Alex (Conference Networker)**: Overwhelmed by 5 competing button colors and disoriented by card tilt while attempting to quickly save contact details.
- **Jordan (Design Director)**: Flags off-ramp typography, multiple saturated gradient buttons, and template-like crypto aesthetic instead of bespoke luxury craft.
