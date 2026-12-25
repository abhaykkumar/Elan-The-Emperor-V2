# Elan The Emperor — Navrang Realty

## What was upgraded
- Improved Navrang Realty logo sizing and responsive header/navigation.
- Centralized lead submission for the hero, secondary enquiry and 15-second popup forms.
- Form validation, phone normalization, honeypot field and duplicate-submit lock while a request is in progress.
- Google Sheets payload maps to the supplied Apps Script `doPost(e)` A:T schema and carries UTM/GCLID attribution fields.
- WhatsApp message is prepared only after the lead endpoint returns `{ "status": "success" }`.
- Thank-you page (`thank-you.html`) is noindex and includes call, WhatsApp and back-to-project links.
- Floor Plan now shows only the two supplied real plan images (4 BHK and 5 BHK); the unavailable Assisted Living placeholder card is removed.
- Each Check Price button opens the enquiry modal on the current page and preselects the relevant configuration in the lead/WhatsApp message.
- Timed popup and Check Price modal ask only for required Full Name and Mobile Number; email and configuration are not required in that modal.
- Floating WhatsApp control uses a proper WhatsApp icon in a circular green button.
- Gallery lightbox, floor-plan viewer, amenities switching, FAQ accordion, mobile navigation and back-to-top interactions retained/refined.
- Google Ads tag/conversion event loads only after valid conversion ID/label values are configured.

## Required configuration before going live
Edit the configuration block at the very top of `script.js`:

```js
window.NAVRANG_CONFIG = {
  googleScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
  whatsappNumber: "918272827226",
  googleAdsConversionId: "AW-XXXXXXXXX",
  googleAdsConversionLabel: "YOUR_CONVERSION_LABEL"
};
```

- Replace the Apps Script URL with the actual deployed Web App URL. It must be deployed to execute as the script owner and accessible to the intended public users.
- Confirm the WhatsApp number is the official lead-receiving number.
- Add only the actual Google Ads Conversion ID and label from the Ads account. These were not supplied, so no IDs have been invented.
- `google_key` is not included in the frontend. Keep the Google Ads webhook authentication key only in the Google Ads lead form webhook configuration.

## Apps Script
`google-apps-script/Code.gs` contains the exact `doPost(e)` code supplied in the brief, including the Google Ads lead webhook handler and the existing 20-column A:T landing-page mapping. Paste it into the Apps Script project attached to the target Google Sheet, deploy a new Web App version, and put the deployed `/exec` URL at the top of `script.js`.

## Important integration note
The static frontend can only confirm a lead if the Apps Script endpoint returns readable JSON to the browser. Apps Script deployments may redirect or encounter browser CORS restrictions depending on deployment and browser settings. Test a real submission from the deployed domain and confirm the new row appears in Google Sheets before running ads. If the browser blocks the response, use a same-origin server-side proxy/backend endpoint; do not switch to an opaque `no-cors` request and falsely show success.

## Google Ads conversion
Google Ads frontend tagging is integrated directly into `script.js` (there is no separate Google Ads config file). Conversion tracking is intentionally dormant until the real `googleAdsConversionId` and `googleAdsConversionLabel` are configured. The event fires only after the lead endpoint returns a success response. Configure/test the conversion in Google Ads and Tag Assistant before launch.

## Run locally
This is a static website. Open `index.html` through a local static server (recommended) and verify assets and navigation. Do not test Apps Script submissions with an unconfigured endpoint.


## Latest UI updates
- The floor-plan section intentionally contains two cards only because only two actual floor-plan images were supplied. No third placeholder/image is shown.
- Clicking either floor-plan `Check Price` opens the same centered enquiry modal over the current page (no scroll jump). The selected floor-plan type is included in the lead message.
- The 15-second popup and the floor-plan enquiry modal require only name and a valid 10-digit Indian mobile number. Email is not requested in this modal.
- Do not advertise the form integration as live until the deployed Apps Script `/exec` URL is configured and a real test lead is confirmed in the Google Sheet. Google Ads conversion tracking also requires the actual Ads conversion ID and label.


## Latest visual and enquiry update
- Replaced the tiny-text banner graphic in the lower luxury/contact section with responsive, accessible HTML copy. Heading and paragraph typography now scales for desktop, tablet and mobile.
- Rebalanced the section into a readable left content panel and a right-side enquiry card; on smaller screens the form stacks beneath the copy.
- The luxury enquiry form collects only full name and mobile number (both required).
- Existing form submission flow opens WhatsApp and redirects to `thank-you.html`. Google Sheets storage still requires the deployed Apps Script `/exec` URL in `script.js`.
- Google Ads conversion events are sent when the conversion ID and label are configured in `script.js`. These values must come from the actual Google Ads account; none are fabricated.


## Premium layout and motion update
- Reworked the project overview into a wider editorial layout with more readable typography, improved image scale, balanced highlights, and a four-column project-facts grid on desktop.
- Refined the project fact cards, highlights rows, overview image, and detailed description panels with consistent spacing, premium colors, borders, shadows, and hover feedback.
- Rebalanced the lower luxury enquiry section into a left content panel and a right enquiry card. The enquiry card now has a subtle vertical float animation on larger screens and stacks cleanly on smaller screens.
- Added progressive scroll-reveal motion: overview image enters from the left, highlights and enquiry panel from the right, and project facts appear with a stagger. Motion respects the user's reduced-motion accessibility preference.
- Kept all existing form submission, validation, WhatsApp, thank-you redirect, floor-plan modal, gallery, FAQ, and attribution behavior intact.
- Responsive breakpoints were refined for desktop, tablet, and mobile.

## Before publishing
The Apps Script endpoint, Google Ads conversion ID, and conversion label remain blank in `script.js` because the actual deployment URL and Ads conversion details were not supplied. Add the real values before expecting Google Sheets lead storage or Google Ads conversion reporting. WhatsApp and the thank-you redirect remain available with the current configured WhatsApp number.

## Final visual refresh — 15 December 2026
- Updated the hero hierarchy to one SEO-friendly H1: “Elan The Emperor Sector 106”, followed by “4 & 5 BHK Ultra-Luxury Homes”.
- Added the requested campaign offer “Book With 25% — ₹5.23 Cr*”, “25:75 Payment Plan Available”, and an “Official Cost Sheet & Brochure” CTA that opens the existing enquiry modal.
- Added a concise four-point hero highlights strip and a clear click-to-call action.
- Changed the gallery to a consistent square-tile grid that adapts from desktop to tablet and mobile.
- Changed the project resources and amenities sections to a premium sky-blue palette with cleaner white cards.
- Enlarged the amenities feature photo and amenity selector thumbnails/cards, added a caption overlay, and retained interactive image switching.
- Added staggered scroll-reveal motion to gallery, resources and amenities; reduced-motion preferences are respected by the existing motion system.
- Retained the five-item FAQ accordion, three enquiry forms, existing floor-plan/gallery viewers, WhatsApp and thank-you flow.
- Price/offer figures are marked indicative and should be checked against the developer’s latest official cost sheet before publication.

## Google Sheets deployment steps
See `google-apps-script/README-DEPLOY.md` for deployment and live-test instructions. The Apps Script code is included, but the deployment-specific `/exec` URL must be supplied and configured in `script.js` before Google Sheets lead storage can work.

- Reworked the header to use one universal clickable phone icon on desktop, laptop, tablet and mobile. Laptop/tablet navigation collapses to a menu to keep the call action visible.

- Footer contact section now displays three coordinated cards: clickable Call Now, project location, and email. The phone number itself is not displayed; the call action remains active.
- Removed the requested footer Note paragraph about independently verifying project information.

- Resized the FAQ-side Elan Advantage card to a compact layout aligned with the FAQ accordion height and width; typography, icons, spacing, pagination and brochure CTA scaled down while retaining the two-page interaction.
