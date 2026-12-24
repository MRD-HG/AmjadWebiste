# Design prompt — صفحة «الخدمات والبرامج» (programs.html)

Use this brief for any future change to the programs page, by a person or an AI.

## Role and goal
You are designing the programs page of **جمعية أمجاد للتربية والأعمال الاجتماعية** (Skhirat, Morocco).
In under 10 seconds a visitor must understand: *what Amjad does (two programs), what it has already achieved,
which projects are live, and how to take part* (volunteer, donate blood, partner, shop).

## What we learned from strong Arab and international charity sites
- **Impact in numbers** high on the page (Qatar Charity "people we reached", Al-Sunbulah «إنجازاتنا في أرقام»): a short row of real figures, never invented ones.
- **Programs grouped by sector**, each project as a card with an image, a one-line promise and one clear action.
- **One clear call to action per block** (volunteer, register, donate blood, partner). No vague "المزيد".
- **Trust signals**: honest status labels (active / in preparation), partners, documented results.
- **Mobile first**: most visitors arrive on a phone, so cards stack, buttons are ≥ 44 px, nothing scrolls sideways.
- **Don't overload**: short impact statements (≤ 2 lines), whitespace, a consistent look with the rest of the site.

## Visual rules (must match the site)
- Font **Cairo**; RTL; Arabic first, `data-translate` keys for EN/FR on every visible string.
- Palette: forest `#123f34`, green `#0d7658` / emerald `#10b981`, burgundy `#861f47`, gold `#d8b060`, mint `#eaf6f0`, page background `#f9fafb`.
- Hero uses the site pattern `images/bg.png` with a dark green gradient (like the home page and the evaluation page).
- Cards: white, radius 20–24 px, 1 px border `#dce7e1`, soft green shadow, lift on hover (disabled with reduced motion).
- Status chips: green «معلومات متاحة» for live projects, gold «قيد الإعداد» for planned ones — **one** label per card.

## Page order
1. Hero: title, one-sentence promise, 2 CTAs (تصفح المشاريع / تطوع معنا), impact strip (4 real figures).
2. Sticky section nav: البرامج · تفاصيل المشروع · المدرسة الإيكولوجية · ساهم معنا.
3. Program browser: two program tabs → project cards.
4. Project detail opens **directly under the cards** (not far below the page).
5. Smart eco-school proposal (clearly labelled as a proposal): intro, four pillar cards, three steps, contact box — no 3D model.
6. «ساهم معنا»: volunteer, donate blood, partner, shop, city memory (coming soon, no fake link).
7. Site footer.

## Must not break
`data-cms-id`, `data-program-family`, `data-family-panel`, `data-project-detail`, `#<id>-detail`, `.program-detail`,
`#programs-structure`, `#smart-eco-school`, `.eco-pillar-card`, `js/cms-connector.js`,
and `tests/milestone2-browser-qa.cjs` + `tests/cms-frontend-e2e.cjs`.
