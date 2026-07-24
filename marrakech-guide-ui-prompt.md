# Marrakech AI Tourism Guide — UI Build Prompt

## 1. Vision

An AI travel guide, "tserkila," that turns a short conversational check-in into a
living, explorable itinerary of Marrakech. The traveler answers a handful of
friendly questions; their trip grows in front of them as a branching journey —
3 days, 3 themes, 9 hand-picked stops — that they can explore as a tree, a map,
or a simple day-by-day list, swap stops on, and leave with a shareable summary.

The feeling we're after: **precision-engineered, not touristy.** Think of the
calm confidence and craft of a great fintech product applied to a warm,
material, unmistakably Moroccan subject. Not a travel-blog aesthetic — a
product aesthetic, wearing Marrakech's colors.

## 2. Scope of this phase

**UI and interaction only.** Build the full front-end experience — every
screen, transition, and micro-interaction — running on local mock data, no
backend. No auth, no real booking/payment, no live AI model behind the chat
(canned, pre-scripted responses are correct here). Optimize entirely for making
the *experience* feel real and premium. Wiring it to real services is a later
phase.

Reference prototype: `Marrakech_Guide_dc.html` (attached alongside this
prompt). It is a working interaction spec — treat its `QUESTIONS`, `NODES`,
`DETAILS`, and `ALTERNATES` data, its state machine (onboarding → tree → map /
list / summary, swap logic, detail sheets), and its copy as the source of
truth for *content and behavior*. Do **not** carry over its visual styling —
that was a rougher first pass. This prompt defines the real design direction.

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 14+ (App Router), TypeScript** | Fast for an agent to scaffold and iterate on; file-based routes map cleanly onto our screens; trivial to deploy a preview; sets us up for a real backend later without a rewrite. |
| Styling | **Tailwind CSS v4** + a small set of **shadcn/ui** primitives (dialog/sheet/tabs only, for accessible behavior — not visual defaults) | Utility classes let an agent move fast and stay consistent with a token-driven `tailwind.config`; shadcn gives correct a11y/focus/keyboard handling for the bottom sheets and overlays for free, fully re-skinned to our design language. |
| Animation | **Framer Motion** | Needed for the tree's entrance stagger, the shared-feel transition between onboarding and itinerary, swipeable detail sheets, and route-reveal animations on the map — all central to the "modern, alive" feeling. |
| Icons | **lucide-react** | Matches the restrained line-icon language already in the prototype; consistent stroke weight reads as precise, not decorative. |
| Map | **react-leaflet** + OpenStreetMap tiles, styled with a **CARTO Positron/Voyager (light) or Dark Matter (dark)** basemap instead of default OSM tiles | No API key friction, and swapping the basemap is the single highest-leverage change to make the map look premium instead of "default Leaflet demo." |
| Fonts | **Geist Sans** (UI text, numbers, body) + a warm serif/display face for headlines — keep **Marcellus** or evaluate **Fraunces** for more editorial character | Geist reads clean and engineered (very close to what Mercury actually ships in); the serif carries the cultural warmth so the product doesn't collapse into generic fintech-clone territory. |
| State | Local component state / React hooks only; reach for **Zustand** only if state needs to genuinely cross routes | This phase doesn't need more than that — don't over-engineer. |

Build mobile-first (this is fundamentally a phone experience) but make it
responsive — the layout should hold up gracefully at tablet/desktop widths
too, not just live inside a phone-frame mockup image. This is a real app now,
not a static two-screen presentation.

## 4. Design direction: Mercury-inspired, Marrakech-rooted

Look at **mercury.com** directly for the exact texture of this — don't
approximate from memory. What to take from it:

- **Radical restraint.** Huge negative space, few colors on screen at once,
  no decoration that isn't load-bearing. Confidence comes from what's *not*
  there.
- **Typographic discipline.** A tight, consistent type scale; large
  confident headlines; numbers and data given their own precise treatment
  (tabular figures, careful tracking). Every piece of text has a clear job.
- **High contrast, purposeful color.** Mostly neutral (near-black / near-white
  / warm off-white), with color used sparingly and deliberately to mark
  meaning — not as base decoration. This is where Marrakech comes in: instead
  of Mercury's cool neutrals, our neutrals should be warm (bone, clay,
  charcoal) and our "purposeful color" moments are terracotta, Majorelle
  blue, and saffron — one accent doing one job at a time, never all three
  competing on screen together.
- **Soft, abstract depth, not photography.** Mercury uses subtle gradients,
  soft-focus orbs and glows rather than stock photography. Translate that
  into abstraction from zellige geometry — faint tessellated line-work, soft
  radial glows in terracotta/Majorelle behind key moments — rather than
  literal postcard imagery of Marrakech.
- **Motion with intent, not flourish.** Smooth, physics-based, quick.
  Elements settle into place; nothing bounces cartoonishly. Motion should
  always be *telling you something changed* (a stop got swapped, a screen is
  ready), never just decorating.
- **Precision components.** Crisp 1px hairline borders over heavy drop
  shadows where possible; consistent corner radii as a real system (e.g. 4 /
  8 / 16 / 24, not arbitrary); buttons and chips with exact, repeatable
  padding.

Deliverable from this section: a small `design-tokens` layer (Tailwind theme
extension) defining the color system (with light **and** dark mode — dark
mode should feel like the "default" premium mode, the way Mercury's marketing
site leans dark), type scale, radii, and motion durations/easings, before any
screen is built.

## 5. Screens & flows to build

Rebuild these as a real navigable app (not phone-frame mockups side by side):

1. **Onboarding — tserkila chat**
   Conversational flow, one question at a time, chips for single/multi
   select, typing indicator, progress indication, smooth message-in
   animation. Completion hands off into the itinerary.

2. **Itinerary — tree view** (primary/default itinerary screen)
   Root → 3 day-branches → 9 leaf stops, laid out programmatically (not
   hand-placed pixels — port the layout logic from the prototype's
   `layout()` approach so it scales if day/stop counts change). Tapping any
   node opens a detail sheet. Give this the strongest "wow" — this is the
   screen that should look unmistakably premium and unlike a generic travel
   app.

3. **Map view**
   Real interactive map, true coordinates, color-coded routes per day,
   custom-styled basemap (see stack table), numbered pins, pin tap opens the
   same detail sheet as the tree.

4. **List view**
   Linear day-by-day agenda, same data, for anyone who doesn't want to
   explore a tree.

5. **Trip summary**
   Stats (stop count, day count, total time), per-day breakdown, mock
   Save/Share actions.

6. **Detail sheet** (shared across tree/map/list)
   Photo/gradient header, description, hours, visit time, working **Swap
   this** (cycles to a real alternate stop) and **More like this**
   (surfaces the alternate(s) to choose from directly) — this needs to
   visibly and satisfyingly update the tree/map/list the moment it happens.

Carry forward the exact interaction requirements already validated in the
prototype (swap logic, live map refresh on swap, tap micro-interactions,
completion celebration, data-driven layout) — the *behavior* is proven; only
the visual language is being rebuilt.

## 6. Non-goals for this phase

- No real backend, database, or auth.
- No live LLM behind the chat — scripted responses are fine and expected.
- No real booking, payments, or third-party travel APIs.
- No content localization — English only for now.

## 7. Definition of done

- Every screen above exists, is reachable through real navigation, and is
  responsive from mobile up through desktop.
- The design system (tokens, type scale, color, motion) is defined once and
  reused everywhere — no one-off inline styling.
- Swapping a stop is reflected instantly and consistently across tree, map,
  and list.
- Dark mode works and is the experience's best-looking state.
- On first look, this should read as "a serious, well-funded product," not
  "a travel demo."
