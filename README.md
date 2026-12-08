# Sparx Apparel Experience

# PROJECT: SPARX APPARELS — PREMIUM CORPORATE WEBSITE & DIGITAL EXPERIENCE

Build a world-class, modern, fully responsive website for **Sparx Apparels**, an apparel manufacturing company. It must feel like a 2026-era international brand: cinematic imagery, refined glassmorphism, fluid motion, and confident typography. Not a generic template.

Inspiration: Emirates.com (rich storytelling, immersive heroes), Apple.com (whitespace, premium typography, refined motion), Nike.com (bold apparel photography). Layer a modern glass UI language on top.

Stack: React, TypeScript, Tailwind CSS, Framer Motion, Supabase. Build the homepage first with exceptional visual quality, then the remaining pages using the same design system.

---

## 1. BRAND
- Use the uploaded Sparx logo exactly as provided. Never recreate, recolour, or distort it.
- Colours: Primary red #D9360B, Navy #080820, White #FFFFFF, Soft background #F7F7F7, Grey #777777.
- Site stays predominantly white/light with navy typography. Red is used for CTAs, active states, small accents and key highlights only.
- Fonts: Manrope for headings, Inter for body. Tight letter-spacing on large headings, generous line-height on body.

---

## 2. DESIGN SYSTEM (IMPORTANT, FOLLOW STRICTLY)

### Corner radius system
Use a modern, consistent radius scale defined as design tokens:
- Buttons and inputs: 9999px (fully pill-shaped) for buttons, 14px for inputs
- Cards: 24px
- Large image panels and hero containers: 32px
- Small chips/badges: pill
- Images inside cards inherit the card radius with overflow hidden
Never mix random radii. Define them once in the Tailwind config and reuse.

### Glassmorphism (use deliberately, not everywhere)
Create reusable glass utilities:
- glass-light: bg white/55–70%, backdrop-blur 20–24px, 1px border white/60%, soft shadow (0 8px 32px rgba(8,8,32,0.08))
- glass-dark: bg navy/40–55%, backdrop-blur 20px, 1px border white/15%, used over photography
Use glass for: the navbar, dropdown panels, floating info cards over hero/photography, product quick-view overlays, stat/feature chips on images, the quote form container on image backgrounds, and the portal dashboard cards.
Always ensure text contrast passes WCAG AA. Add a subtle noise or gradient edge highlight (inner 1px top border) for depth. Provide a solid fallback where backdrop-filter is unsupported.
Do not use neon glows or heavy gradients. Keep shadows soft and layered.

### Colour usage
White and #F7F7F7 section backgrounds alternate with full-bleed photography. Occasional deep navy sections for contrast. Red used sparingly.

### Spacing and layout
Large vertical rhythm (py-24 to py-40 on desktop), 12-column grid, max width 1440px, generous whitespace. Use bento-style grids for capabilities and products with varied card sizes.

---

## 3. NAVIGATION (MODERN FLOATING GLASS NAVBAR)

Desktop:
- A floating, pill-shaped glass navbar inset from the top (about 16–20px margin, max-width ~1200px, centred), not a full-width bar.
- Transparent-glass over the hero (glass-dark with white text), transitioning smoothly to glass-light with navy text on scroll. It also shrinks slightly in height on scroll.
- Left: Sparx logo. Centre: Home, About, Capabilities, Manufacturing, Products, Sustainability. Right: Client Portal (text link with icon) and a red pill "Get a Quote" button with a subtle arrow that slides on hover.
- Active link indicator: a sliding red pill/underline that animates between items using Framer Motion layoutId.
- Dropdowns: wide glass mega-menu panels (24px radius) that fade and scale in with a short stagger on items. Include small image thumbnails and one-line descriptions for Capabilities and Products.
- Hide on scroll down, reveal on scroll up.

Mobile:
- Compact glass top bar with logo and a morphing hamburger-to-close icon.
- Full-screen glass overlay menu (backdrop blur) with large staggered link animations, nested accordion for sub-items, and a prominent Get a Quote button at the bottom. Lock body scroll while open and trap focus for accessibility.

---

## 4. MOTION & ANIMATION (FRAMER MOTION)

Use a consistent motion language: ease [0.22, 1, 0.36, 1], durations 0.5–0.9s, 12–24px translate distances.
Implement:
- Smooth inertial scrolling (Lenis).
- Staggered text reveals: headlines animate in line by line or word by word with a mask reveal.
- Scroll-triggered image reveals using clip-path or scale-from-1.1 with fade.
- Subtle parallax on hero and large editorial images.
- Magnetic hover on primary buttons, with a gentle scale and arrow movement.
- Cards: lift 6–8px on hover, image zooms slowly inside, glass overlay slides up with "Learn More".
- Horizontal scroll-linked progress for the Process section with an animated connecting line that draws as the user scrolls.
- Page transitions: soft fade plus slight slide between routes (AnimatePresence).
- Custom skeleton/shimmer loading states and a refined branded preloader (logo fade, thin red progress line).
- Scroll progress indicator (thin red line at top).
- Respect prefers-reduced-motion by disabling parallax and large movements.
Keep it elegant, not busy. Animated counters only if real data is supplied by the company.

---

## 5. SITE STRUCTURE
Pages: Home, About Sparx, Our Capabilities, Manufacturing, Products (with product detail pages), Sustainability, Quality Assurance, Our Process, Contact Us, Client Portal / Payments, Admin Dashboard. Navigation must be consistent and fully functional.

---

## 6. HOMEPAGE

A. Navigation: as specified above.

B. Hero (cinematic, full-screen)
- Full-screen image slider with 4 professional photographs (premium apparel, modern garment factory, close-up fabric and stitching, finished collections) with slow Ken Burns zoom and crossfade transitions, plus a slide progress indicator. Use a real 3D hero only if a genuine asset exists; otherwise use the slider.
- Headline: "Crafting Apparel. Creating Possibilities."
- Supporting text: "Driven by craftsmanship, powered by innovation. Discover how Sparx Apparels transforms ideas into exceptional apparel."
- Buttons: "Explore Our Capabilities" (red pill) and "Start a Project" (glass pill).
- A small floating glass card at the bottom corner showing the current slide caption and slide controls. A subtle animated scroll cue.

C. Brand introduction: "More Than Manufacturing. We Create Possibilities." Two-column editorial layout with a large rounded (32px) image with parallax on the left, text on the right, and a "Discover Our Story" button. Add a small overlapping glass card on the image with a short descriptor (no invented stats).

D. Capabilities showcase: bento grid of large image cards (24px radius) with hover animation and glass label overlay. Cards: Apparel Manufacturing, Garment Production, Fabric Selection, Cutting & Preparation, Sewing & Stitching, Finishing & Packaging, Quality Control, Custom Apparel Solutions. Each has image, title, short description, and a Learn More interaction.

E. Manufacturing excellence: "Precision in Every Stitch." Supporting text: "Every garment represents our commitment to craftsmanship, consistency, and quality." Cinematic image-and-text layout with a sticky text panel and scrolling image stack (industrial sewing machines, skilled operators, fabric preparation, production lines, inspection, finished goods). Do not invent statistics or certifications.

F. Our process: scroll-driven horizontal journey with numbered glass step cards and an animated connecting line:
01 Concept & Design, 02 Material Selection, 03 Production Planning, 04 Garment Manufacturing, 05 Quality Inspection, 06 Finishing & Delivery. Each has supporting photography.

G. Product showcase: modern grid of large product photographs (T-shirts, Polo shirts, Hoodies, Sweatshirts, Sportswear, Custom apparel). Each has image, name, short description, and a View Details button, with a glass quick-view overlay on hover.

H. Quality assurance: "Quality Is Not an Option. It's Our Standard." Detailed imagery of fabric inspection, stitching inspection, measurement checks, finishing and final inspection, presented as a glass-captioned image mosaic.

I. Sustainability: editorial section with nature-inspired photography and fabric textures. Do not claim certifications or achievements unless verified.

J. Final CTA: full-width rounded (32px) photographic panel with dark overlay and a glass content card. Headline: "Let's Create Something Exceptional." Text: "Looking for a reliable apparel manufacturing partner? Let's discuss your next project." Buttons: "Request a Quote" (red) and "Contact Our Team" (glass).

K. Footer: navy footer with large logo, link columns, newsletter input with pill button, social links, and a subtle top radius (32px).

---

## 7. ABOUT PAGE
Corporate storytelling with alternating image/text sections: introduction, philosophy, vision and mission, values (glass cards), approach to manufacturing, commitment to clients, operational photography. Do NOT invent founding year, history, workforce size or achievements; use clearly marked editable placeholders.

## 8. CAPABILITIES & MANUFACTURING PAGE
Detailed sections: apparel production, fabric sourcing, cutting, sewing, finishing, quality assurance, packaging, custom orders. Large imagery, an interactive manufacturing timeline, and a "Request Manufacturing Quote" button that opens a glass modal with a detailed inquiry form.

## 9. PRODUCTS PAGE
Premium catalogue with animated pill category filters (T-shirts, Polo shirts, Hoodies, Sweatshirts, Sportswear, Custom Apparel) and smooth layout animation when filtering. Cards show large image, name, description, sizes, and colours. Product detail pages with image gallery, and a product enquiry / order request form. Catalogue data comes from Supabase so products can be added by admins.

## 10. CLIENT PORTAL & PAYMENTS
- Supabase Auth: registration, login, password reset.
- Dashboard (glass cards): order history, order status tracking, invoice viewing, downloadable invoices, outstanding balance, payment history.
- Payments: PayHere (preferred, Sri Lanka) and Stripe as an alternative. Full payment, partial payment, and invoice-based payment, with confirmation, transaction references and status updates.
- IMPORTANT: no fake payment buttons or fake success messages. Use secure server-side functions (Supabase Edge Functions) and verified webhook/callback signature validation. Never store card data. Never expose keys in frontend code. If credentials are missing, build the full interface and clearly mark the integration as "Awaiting credentials".

## 11. GET A QUOTE SYSTEM
Elegant multi-step form in a glass container with progress indicator. Fields: full name, company, email, phone, country, product category, estimated quantity, required services, project description, expected delivery date, file upload (Supabase Storage). Store in the database, show an animated confirmation, and make enquiries reviewable in the admin dashboard.

## 12. CONTACT PAGE
Split layout: image on one side, glass contact card on the other. Contact form, email/phone/address placeholders, Google Maps placeholder, social links, business enquiry CTA.

## 13. ADMIN DASHBOARD
Secure, role-based access (separate roles table, server-enforced via Supabase RLS). Admins can view enquiries, manage products and images, manage client accounts, view orders, create and manage invoices, monitor payment statuses, update order progress, and manage site content. Dashboard uses a clean modern layout with glass cards, sidebar, and data tables.

---

## 14. IMAGES
Use high-quality real photography (Unsplash or other legitimate sources) as placeholders: garment factories, skilled workers, fabric textures, stitching, sewing machines, cutting, quality inspection, finished apparel. Never reuse the same image across sections. Lazy-load, use correct aspect ratios, responsive srcset, and blur-up placeholders. Large imagery should dominate; avoid text-heavy layouts.

## 15. TECHNICAL
Fully responsive (mobile, tablet, desktop), SEO-friendly (semantic HTML, meta tags, Open Graph), accessible (keyboard navigation, focus states, ARIA, contrast), fast (code splitting, optimized images), reusable components, clean architecture, database-backed enquiries and orders. All buttons and navigation must be functional.

## 16. FINAL DIRECTION
Modern, premium, and calm: floating glass navbar, pill buttons, 24–32px rounded image cards, restrained glassmorphism over photography, fluid scroll-driven motion, and red used as a precise accent. Every section should feel art-directed, like an international apparel brand's corporate site.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c7795e1b-ae85-47f9-9bbc-64b45290989a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
