# Shree Vinayak Vastralok

Premium static website for **Shree Vinayak Vastralok**, a complete family clothing and ethnic wear store in Hargaon, Sitapur (U.P.).

The site is built with semantic HTML5, CSS3 and vanilla JavaScript. It has no build step and is ready to deploy as a static site.

## Live site

- Website: https://akshaycoderg.github.io/shree-vinayak-vastralok/
- Repository: https://github.com/akshaycoderg/shree-vinayak-vastralok

## Sections

1. Announcement bar
2. Sticky header with navigation, search, wishlist and enquiry bag
3. Hero slider
4. Six collection cards
5. Four featured products
6. Bridal collection banner
7. About the store
8. Testimonials carousel
9. Instagram gallery
10. Store hours and location
11. Five-column footer with newsletter signup

## Local preview

Run any static file server from this folder, for example:

```powershell
node "C:\path\to\static-server.js" "C:\path\to\shree-vinayak-vastralok" 4173
```

Then open `http://127.0.0.1:4173/`.

## Configuration

All business and integration values live at the top of `script.js` in the `CONFIG` object:

```js
var CONFIG = {
  whatsappNumber: "919984056762",
  instagramUrl: "https://www.instagram.com/shreevinayakvastralok/",
  mapsUrl: "https://maps.app.goo.gl/k4rXF4Hz2zKXKPe47",
  newsletterEndpoint: ""
};
```

- Every WhatsApp button opens `https://wa.me/919984056762` with a category- or product-specific message.
- `newsletterEndpoint` is intentionally empty. The form clearly states that signup is frontend-only. Add a provider endpoint (for example Formspree or Mailchimp) to send submissions.
- Wishlist and enquiry-bag selections are stored in `localStorage`. No checkout or payment is processed.

## Content notes

- Featured products show **sample MRP and discounted prices in INR**, marked as indicative on the page. These are placeholder numbers for layout only — replace `data-mrp`, `data-price` and the visible price markup in `index.html` with the store's real prices before launch. No inventory or availability is invented.
- Testimonials are labelled **Sample review** and **Awaiting verification**. They are placeholders for layout only and are not presented as real customer reviews.
- Store hours, address, phone number and social links were supplied by the business.

## Deployment

The site is deployed with GitHub Pages from the `main` branch root. The `.nojekyll` file keeps GitHub Pages from processing the static assets.

To deploy updates:

```powershell
git add .
git commit -m "Update website"
git push origin main
```

GitHub Pages publishes the new commit automatically.

## Files

```text
index.html      Page markup, metadata and LocalBusiness JSON-LD
styles.css      Design system, layout, components and responsive rules
script.js       Slider, search, modal, drawers, carousel and form behaviour
assets/         Optimized WebP images grouped by section
og-image.jpg    Social sharing image (1200 × 630)
favicon.svg     SVG favicon
favicon.png     Apple touch icon
robots.txt      Search crawler rules
sitemap.xml     Single-page sitemap
```
