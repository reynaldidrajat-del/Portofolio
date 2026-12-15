# Reynaldi Drajat's portfolio design research

**Recommendation.** Build an editorial portfolio around the decisions and workflows behind the enterprise systems. Put one example of the work in the first screen, then give visitors a choice between reading the case studies, downloading the CV, and contacting Reynaldi. Use a light paper background, dark ink, one blue accent, and restrained motion.

The starting assumption is that business and system analyst hiring is the primary goal. LMS, E-KPI & HRIS, and Workforce are the proposed featured projects because they show three different responsibilities. The interview covers audience, visual tone, which projects to lead with, and what can be shown publicly. Any pending answer is a provisional design choice. This is a local research deliverable.

[Open the interactive scorecard and layout wireframe](portfolio-ui-scorecard.html)

## Current local portfolio

| Area | Observed | Design opportunity |
| --- | --- | --- |
| First screen | At 1280 × 720 the hero carousel begins around y=660 and the Selected Work heading starts around y=1,420. At 390 × 844 the carousel begins around y=706 and the heading starts around y=1,208. Exact positions vary with viewport and animation. | Reserve first-screen space for one project artifact. Keep the role and actions legible within the first view. |
| Visual evidence | The portfolio calls the hero images system screenshots, while those images and the project galleries use Unsplash placeholders. | Use approved, redacted screenshots where available. Otherwise use simplified visual reconstructions labeled “Illustrative demo” or diagrams labeled with the workflow they illustrate. Update visible copy and alt text to match. |
| Project browsing | Six projects are shown as long alternating rows with a gallery per project. Selected Work alone spans about 4,400 px at the measured mobile viewport. | Present three projects up front, give each a direct case-study link, and list the other three as compact rows. Use deeper media inside cases. |
| Professional credibility | The profile, career history, education, and certifications already exist. The timeline places job titles below employers, including two successive roles at the same employer. | Group the promotion under one employer, make roles and responsibilities easy to scan, and link relevant jobs to evidence in the project cases. |
| Visual identity | Fraunces and Inter, white and zinc surfaces, a blue accent, gradients, timed role changes, a marquee, and several reveal effects. Mobile has a visible EN/ID control and an openable AI widget. | Use the established typography and blue accent. Give systems work a coherent visual language through labeled diagrams, paper surfaces, captions, and consistent spacing. |
| Contact and assistant | Email, LinkedIn, CV and a floating assistant exist. The assistant has starter chips, bilingual replies, and a WhatsApp follow-up option. | Turn direct contact into a visible page action. Use a mobile chat sheet, contextual question starters, and clear feedback in the existing widget. |

The audit combines local Playwright inspection at desktop and mobile sizes with a review of the hero, project, layout, contact, and chat components. Dimensions are a snapshot of the tested viewports.

## What each resource contributed

| Resource | Useful references | Portfolio application |
| --- | --- | --- |
| Supahero | A gallery of existing site heroes. The Screen Studio example gives a product-led reference. The Stefan Stefancik portfolio gives a personal-site reference. | Compare where each design puts identity, the visual and the action. Use the split emphasis to bring one proof artifact into Reynaldi's first screen. [Supahero](https://supahero.io/) · [Screen Studio](https://supahero.io/hero/screen-studio) · [Stefan Stefancik](https://supahero.io/hero/stefan-stefancik) |
| Kawai Design | Located the original “100 Text Animations” demo, including fade, upward slide, typewriter, blur, shuffle and 3D effects. | Use a brief reveal for an optional headline accent or progress cue. Keep the name and role readable immediately. [100 Text Animations](https://kawai-text-animation.pages.dev/) |
| 21st.dev | Community React/Next.js references for bento case-study cards, features, comparisons, navigation, and AI chat UI. | Use component behavior as reference and implement with the current layout and theme. The gallery supplies multiple patterns for each surface. [Component library](https://21st.dev/community/components) · [Bento case studies](https://21st.dev/@shadcnblockscom/components/casestudy-5) · [Feature patterns](https://docs.21st.dev/community/components/s/features) |
| Originkit | The public catalogue includes contour and ripple backgrounds, WebGL galleries, animated typography and hover effects. Some examples are presented as Framer components or use Three.js. | Adapt line and contour motifs into lightweight visuals. Compare elaborate galleries to simple, labeled screenshots to decide where effects earn their cost. [Backgrounds](https://www.originkit.dev/category/background-animation) · [Topo Contour](https://www.originkit.dev/components/topo-contour) · [Image Tunnel Carousel](https://www.originkit.dev/components/image-tunnel-carousel) |
| Use & Modify | A type specimen directory with individual licensing references. Relevant alternatives include Cormorant, Chivo, Montagu Slab and Playfair Display. | Test the same EN/ID headings, UI labels and captions in each pair. Retain the current pair if alternatives add little. Confirm the individual font file's web distribution terms if adopting it. [Cormorant](https://usemodify.com/fonts/cormorant/) · [Chivo](https://usemodify.com/fonts/chivo/) · [Montagu Slab](https://usemodify.com/fonts/montagu-slab/) · [Playfair Display](https://usemodify.com/fonts/playfair-display/) |
| MotionSites | Viktor's numbered navigation and moving project list, Vektor's dark 3D gallery, and a cinematic tutorial with animated type and a mobile menu. | Test stronger project sequencing and a compact menu. Compare video, parallax, and glass treatments as visual variants. [Viktor](https://motionsites.ai/design/creative-portfolio) · [Vektor](https://motionsites.ai/design/experiments-gallery) · [Animated site tutorial](https://www.motionsites.ai/lesson/build-animated-website-with-ai) |

References above are patterns for an original design. The current implementation can use CSS, Tailwind and Framer Motion already in the repo. Review an individual example's license before importing its source, font files, or assets. MotionSites publishes its own usage terms. [MotionSites terms](https://motionsites.ai/terms)

## Scoring overlapping ideas

The scores are design judgments for this portfolio and the provisional hiring goal. They come from reviewing public examples, the local site and the likely implementation. A score of 5 means the option serves that criterion very well. Scores weight **goal fit (F) 30%**, **usability and accessibility (U) 25%**, **mobile and performance (P) 20%**, **distinctiveness (D) 15%**, and **ease of implementation and maintenance (E) 10%**. Weighted score out of 100 = 6F + 5U + 4P + 3D + 2E. Ties favor usability, then goal fit and mobile performance. Sources beneath each heading are evidence for the pattern family. Some contenders are adaptations or the current site's baseline.

### Hero

[Supahero's Screen Studio example](https://supahero.io/hero/screen-studio), [Supahero's Stefan Stefancik portfolio](https://supahero.io/hero/stefan-stefancik), [MotionSites' animated portfolio tutorial](https://www.motionsites.ai/lesson/build-animated-website-with-ai).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Split role + one labeled project artifact** | 5 | 5 | 5 | 4 | 4 | **95** |
| Centered headline with a single media panel | 4 | 5 | 5 | 3 | 5 | 88 |
| Cinematic full-bleed video | 3 | 3 | 2 | 5 | 2 | 60 |
| Auto-advancing multi-image stage | 3 | 3 | 2 | 3 | 4 | 58 |

### Selected-work index

[21st's Bento Grid case studies](https://21st.dev/@shadcnblockscom/components/casestudy-5), [21st's features catalogue](https://docs.21st.dev/community/components/s/features), [MotionSites' Viktor project list](https://motionsites.ai/design/creative-portfolio).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **One featured card + two compact cards in a linear mobile layout** | 5 | 5 | 5 | 4 | 4 | **95** |
| Three equally sized editorial cards | 5 | 5 | 5 | 3 | 5 | 94 |
| Alternating full-width project rows | 4 | 4 | 5 | 4 | 4 | 84 |
| Sticky scroll card deck | 4 | 3 | 3 | 5 | 2 | 70 |
| Auto-rotating project gallery | 3 | 2 | 2 | 4 | 3 | 54 |

### Project media

[21st's features and image comparisons](https://docs.21st.dev/community/components/s/features), [Originkit's Image Tunnel Carousel](https://www.originkit.dev/components/image-tunnel-carousel), [MotionSites' Vektor gallery](https://motionsites.ai/design/experiments-gallery).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Captioned workflow diagram + one annotated frame** | 5 | 5 | 5 | 5 | 3 | **96** |
| Manual before/after panels with text captions | 5 | 4 | 4 | 4 | 3 | 84 |
| Inline thumbnail gallery with previous/next controls | 4 | 5 | 4 | 3 | 4 | 82 |
| Drag-to-compare image slider | 4 | 3 | 4 | 4 | 3 | 73 |
| WebGL image tunnel or 3D room | 2 | 2 | 1 | 5 | 1 | 43 |

### Headline and section motion

[Kawai's text animation demos](https://kawai-text-animation.pages.dev/), [Originkit's Text Vaporize](https://www.originkit.dev/components/text-vaporize), [MotionSites' animated typography tutorial](https://www.motionsites.ai/lesson/build-animated-website-with-ai).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Static role + one-shot optional accent reveal** | 5 | 5 | 5 | 4 | 5 | **97** |
| Fully static copy and sections | 5 | 5 | 5 | 2 | 5 | 91 |
| Typewriter on secondary text only | 3 | 3 | 4 | 4 | 4 | 69 |
| Looping rotating role titles | 3 | 3 | 4 | 3 | 4 | 66 |
| Scramble, particle dissolve or 3D letters | 2 | 2 | 2 | 5 | 2 | 49 |

### Background

[Originkit's background catalogue](https://www.originkit.dev/category/background-animation), [Originkit's Topo Contour](https://www.originkit.dev/components/topo-contour), [MotionSites' animated backgrounds](https://motionsites.ai/backgrounds).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Static faint process grid or fine contour lines** | 5 | 5 | 5 | 4 | 5 | **97** |
| Plain paper with a soft static radial tint | 4 | 5 | 5 | 3 | 5 | 88 |
| One finite line ripple on a project accent | 4 | 4 | 4 | 4 | 3 | 78 |
| Pointer-tracking shader, looping footage or WebGL | 2 | 2 | 1 | 5 | 1 | 43 |

### Navigation

[21st's navigation catalogue](https://21st.dev/community/components/s/navigation), [MotionSites' Viktor navigation](https://motionsites.ai/design/creative-portfolio), [MotionSites' responsive menu tutorial](https://www.motionsites.ai/lesson/build-animated-website-with-ai).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Sticky section bar + mobile disclosure + locale** | 5 | 5 | 5 | 3 | 4 | **92** |
| Compact editorial menu with section numbers | 3 | 4 | 5 | 4 | 4 | 78 |
| Floating icon dock or spatial navigation | 3 | 3 | 3 | 4 | 2 | 61 |

### CTA style

[21st's button and CTA examples](https://21st.dev/community/components), [MotionSites' liquid-glass CTA example](https://www.motionsites.ai/lesson/build-animated-website-with-ai).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Solid primary + quiet outlined secondary** | 5 | 5 | 5 | 3 | 5 | **94** |
| Subtle border sweep on optional tertiary link | 4 | 4 | 5 | 4 | 4 | 84 |
| Liquid glass primary CTA | 3 | 3 | 3 | 5 | 3 | 66 |
| Magnetic or neon CTA | 2 | 2 | 3 | 4 | 3 | 52 |

### Typography

[Use & Modify's font catalogue](https://usemodify.com/), [Supahero's personal portfolio reference](https://supahero.io/hero/stefan-stefancik), [MotionSites' editorial typography example](https://www.motionsites.ai/lesson/build-animated-website-with-ai).

| Implementation | F | U | P | D | E | Score |
| --- | --: | --: | --: | --: | --: | --: |
| **Fraunces + Inter, local portfolio baseline** | 5 | 5 | 5 | 4 | 5 | **97** |
| Chivo-only technical system | 4 | 5 | 4 | 3 | 4 | 82 |
| Cormorant headings + Inter UI | 4 | 4 | 4 | 5 | 3 | 81 |
| Montagu Slab headings + Inter UI | 4 | 4 | 4 | 4 | 3 | 78 |
| Playfair Display headings + Inter UI | 4 | 4 | 4 | 3 | 3 | 75 |

## Implementation catalogue

**First pass** belongs in the local prototype. **Second pass** needs content or assets, or benefits from more testing. **Optional** makes sense for a specific design direction. **Defer** scores poorly for the current brief.

### Hero and identity

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Split hero | Put name, role, one sentence and two actions beside the current featured case. Stack the text first on phones. | First pass |
| Hero project artifact | Use an E-KPI workflow card with “Set targets · Review · Report,” or an LMS module flow. Link the artifact to its case. | First pass |
| Always-visible role | Use “Business & Systems Analyst” or a role label the interview confirms. Explain what Reynaldi delivers in a second line of text. | First pass |
| Human portrait | Place an approved portrait in About or next to a short intro. Let case media carry the first screen when hiring is the priority. | Second pass |
| Availability indicator | Show one plain-language availability note if it matches the current situation. | Second pass |
| Centered hero | Center one core heading, a short positioning line, then a wide case artifact. Useful when a split composition feels too busy. | Optional |
| Project poster | Open with one image-led, full-width case study and use a small visible subtitle for the role. Works best with a strong approved artifact. | Optional |
| Cinematic entrance | Reserve a short optional demo clip for a project page. Hero video is a lower-scoring first-screen alternative. | Defer |

### Work index and case pages

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Featured work grid | Lead with one case and two supporting cards. Use a straightforward single-column order on mobile. | First pass |
| Standard project card | Give each card a title, contribution, image or diagram, and explicit “Read case study” link. | First pass |
| Compact archive | List the remaining work with a purpose or deliverable per row. Show all work without paging. | First pass |
| Shareable case pages | Give each featured project a stable URL, an EN/ID title, and a clear next-case action. | First pass |
| Case-study structure | Use Challenge, My role, Decisions, Delivery, and Outcome. Include metrics only where Reynaldi can substantiate them. | First pass |
| Artifact captions | Say what is being shown, whether it is illustrative, and what decision or workflow it explains. | First pass |
| Workflow diagram | Show inputs, key decisions, and outputs in 3–5 steps. Wrap into a vertical sequence on mobile. | First pass |
| Annotated screen | Use one approved screenshot with a few numbered captions and a text equivalent. Keep native screen text large enough to inspect. | Second pass |
| Reconstructed screen | Rebuild a small product view with fictional data and an “Illustrative demo” label if sharing the production screen is impractical. | Second pass |
| Before and after panels | Show scattered KPI spreadsheets beside a centralized review workflow, using illustrative labels. Stack the panels on mobile. | Second pass |
| Keyboard-ready media viewer | Let visitors open an image at readable size, navigate with previous/next and exit with Escape. Provide an accessible caption. | Second pass |
| Case-study table of contents | On longer cases, link to the current section. Use an inline list on mobile. | Second pass |
| Process tabs | Switch between a small number of meaningful stages such as requirements, design, UAT, and rollout. Make sequence readable without interaction. | Optional |
| Manual carousel | Put a small prev/next gallery inside an image-rich case. Show the current position and controls. | Optional |
| Category filter | Add HR, operations, data, or procurement filters if the archive grows enough for browsing by domain. | Optional |
| Side-by-side comparison slider | Add one to a case if a comparison substantially benefits from scrubbing over the same frame. Provide an equivalent static comparison. | Optional |
| Scroll-linked case sequence | Try a short sticky artifact beside explanatory copy on desktop, with the same steps in document order on touch and reduced motion. | Optional |
| Immersive image tunnel | Consider as a standalone experiment if the goal becomes motion design or creative coding. | Defer |

### Navigation, language and document hierarchy

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Sticky section bar | Use Work, About, Experience and Contact. Preserve anchor offsets and indicate the current section without depending on color. | First pass |
| Mobile menu | Use a labeled disclosure with a visible close action. Preserve focus and scroll position. | First pass |
| EN/ID switch | Keep the current preference behavior and increase the touch area. Check title wraps, alt text, project labels, menu names, and long chat prompts in both languages. | First pass |
| Short paths to key actions | Link to work from the hero and to the public CV from the hero and Contact. Keep chat and contact controls distinct. | First pass |
| Project breadcrumb | Add “Work / Project” and a return link with a predictable target. | Second pass |
| Visible project anchor | Add direct links to selected cases so a recruiter can share one without explaining where to scroll. | Second pass |
| Reading-progress bar | Use one only on a longer case with a meaningful beginning and end. | Optional |
| Numbered or icon navigation | Test as an editorial treatment if it helps orientation on desktop. Keep text labels legible. | Optional |

### About, experience and credibility

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Grouped experience timeline | Group Reynaldi's two Modernland roles. Give each a line for date, responsibility, and related work. | First pass |
| Skills mapped to proof | Replace the moving tool marquee with a static set of capability groups. Link Process mapping, Data and Delivery to one case each. | First pass |
| Credibility facts | Surface relevant role progression, education and credentials with a link to more detail. | First pass |
| Analyst process panel | Show why BRDs, process maps and UAT matter using a specific moment in the LMS or Workforce case. | Second pass |
| Education and certification summary | Keep degree, thesis and select role-relevant certifications compact. Put the full detail in Experience if needed. | Second pass |
| Personal note | Add two or three sentences about collaboration style alongside the portrait. | Second pass |
| Testimonial | Include a genuine quote with permission if it says something a case study cannot. | Optional |
| Downloadable sample deliverable | Share a sanitized process map, UAT checklist or BRD excerpt with scope and context. | Optional |

### Visual system and motion

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Paper, ink and blue | Use warm off-white #F7F6F2, ink #17212B, body #425265, and link/CTA blue #1747B7 as initial tokens. Contrast-test final states and tints. | First pass |
| Typographic hierarchy | Reuse Fraunces for headings and Inter for UI and body. Initial prototype sizes are 40–48 px hero on phones, 64–80 px on wide screens, 16–18 px body and 14 px captions. | First pass |
| Spacing and reading width | Start around 20–24 px mobile gutters, 32–48 px desktop gutters and an approximately 1,120–1,200 px wrapper. Keep long prose around 60–70 characters per line. | First pass |
| Frame system | Use the same image border, caption and surface radius across cases so a process map and a screen sit comfortably together. | First pass |
| Static technical texture | Put a faint process grid or fine contours behind one hero artifact. Keep body copy on a solid surface. | First pass |
| One-shot short reveal | Animate one accent or case visual with a small translation and opacity change. Make it optional under reduced motion and let the rest of the page load normally. | First pass |
| Shared focus/hover cues | Use visible focus rings, underlined links where expected and brief color or border feedback. Keep cards actionable on touch. | First pass |
| Font pairing alternatives | Compare Cormorant, Montagu Slab and Playfair Display with Inter. Compare Chivo as a single-family technical direction. | Optional |
| Reduced-motion composition | Use the same reading order and controls with motion removed. Disable ambient effects on touch or slow devices as appropriate. | First pass |
| Typewriter | If a more expressive style is chosen, use one finite cycle for optional text, such as a demo label. The semantic headings present their full text. | Optional |
| Finite line ripple | Try a quiet Originkit-inspired line pulse once on case opening. | Optional |
| Cinematic project header | Pair one short user-initiated clip with a low-bandwidth poster. Add a text account of the key point. | Optional |
| Looping effects | The role rotator, moving skill marquee, pointer displacement, glitch and ambient shaders compete with reading. A dedicated motion demo would be a better fit. | Defer |

### Contact and AI assistant

| Idea | How it could work here | Priority |
| --- | --- | --- |
| Direct contact panel | Route hiring inquiries to Email and LinkedIn with clearly named links. Keep the CV visible within reach. | First pass |
| Copy email feedback | Preserve the copy button and announce confirmation. Show text beside its icon or provide an accessible label. | First pass |
| Outcome-based contact tone | For hiring, open with roles and location. For consulting, lead with the systems and work Reynaldi can take on. | First pass |
| Desktop chat popover | Keep the assistant user-initiated and size it so it leaves room to continue reading. | First pass |
| Mobile chat sheet | Use a viewport-aware sheet with a visible close button and a composer that stays usable when the keyboard opens. | First pass |
| Contextual starter questions | Show “What did Reynaldi do on this project?” on case pages and broad questions on the homepage. | Second pass |
| Simple loading and retry | Give waiting, error, retry and offline states clear text. Announce a completed response once. | First pass |
| Assistant-to-work links | Use case or CV quick links drawn from known routes, with visible labels. Retain the user route to Contact regardless of chat experience. | Second pass |
| Direct enquiry form | Consider a minimal form if qualified consulting inquiries become the goal and a delivery endpoint is configured. | Optional |
| Fake typing or auto-open | Current live replies already take an observable amount of time. Additional timed text or a chat window that opens on its own adds friction. | Defer |

## Proposed first prototype

**Desktop.** A compact header above a two-column opening. Left shows Reynaldi's name, fixed role, location, one sentence, “View selected work” and “Download CV.” Right shows a single illustrated workflow or approved screen with a caption. A bento-style work index follows with one large card, two compact cards and an archive link. About and the grouped timeline lead into a quiet contact panel.

**Mobile.** The profile and two actions lead, followed by a preview artifact. Project cards stack in reading order. Cases use inline captions before optional larger media. The chat launcher opens a sheet from the lower edge.

| Case | Evidence to prepare | Story to lead with |
| --- | --- | --- |
| E-KPI & HRIS | A three-step review workflow or approved, redacted HRIS view. | How scattered KPI records became a review workflow and what Reynaldi owned in data mapping, workflow design and integration testing. |
| Learning Management System | A simple catalog → progress → certification visual or approved module screenshot. | How HR requirements became module flows, with Reynaldi involved through rollout. |
| Workforce Attendance | A simplified schedule and attendance flow using fictional example data if needed. | How workshops and the BRD connected check-in and shift coverage through UAT and go-live. |
| E-Procurement, Land & Assets, Property systems | One paragraph and an optional diagram per project. Promote one to a featured slot if the interview identifies it as stronger evidence. | Highlight the specific deliverable or decision that best shows the contribution. |

**Visual alternatives after the interview.** For a more cinematic direction, use one dark section or user-initiated case intro and retain the same reading order. For a more technical direction, try Chivo, lighter borders and a larger diagram-led visual. For a consulting goal, put the relevant service or engagement paths close to the first screen and swap the secondary action to “Discuss a project.”

## Local prototype checks

- Run the desktop and mobile layouts at common widths including 320, 390, 768 and 1280 px. Try English and Indonesian at each width. At 390 px, check that the first screen communicates the role and shows an identifiable project artifact.
- Verify visible focus, keyboard tab order, Escape and focus return for open menus, galleries and chat. Try browser zoom and mobile keyboard behavior. Aim for 44 × 44 px for primary touch controls and check other controls against WCAG 2.2's target size and spacing rules. Support reduced motion. If automatic movement runs for more than five seconds alongside content, provide a pause, stop or hide control where required. [Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- Verify the first art asset uses responsive sizes with reserved space, and defer additional media to the relevant case. Use LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 as field targets at the 75th percentile. A local run gives a regression baseline. [Web Vitals](https://web.dev/articles/vitals)
- Ask someone unfamiliar with the site to find one project, explain what Reynaldi contributed, download the CV and find the contact method they would use. Use their answers to test the hierarchy and language.
- Open the existing chat from the prototype and test a project question, a follow-up, the locale controls and the mobile layout alongside the keyboard. The prototype can use the established application and existing Workers AI API when connected.
