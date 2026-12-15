# Google Sheets / Apps Script setup — Elan The Emperor

The supplied `Code.gs` is included in this folder. It handles website enquiry submissions (columns A:T, including UTM and click-ID attribution) and Google Ads lead form webhook submissions.

## Connect it to the correct Google Sheet

1. Open the Google Sheet where Navrang Realty should receive leads.
2. Choose **Extensions → Apps Script** from that Sheet so the script is bound to the intended spreadsheet.
3. Replace the editor contents with this folder's complete `Code.gs` file and save.
4. Choose **Deploy → New deployment → Web app**.
5. Set **Execute as** to **Me**. Set access to the public access option required for your website and Google Ads webhook (typically **Anyone**, if permitted by your Workspace policy).
6. Deploy, authorize the requested permissions, and copy the Web app URL ending in `/exec`.
7. Open `script.js` and paste that URL into `googleScriptUrl` near the top:
   `googleScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"`
8. Save and upload the website. Submit a real test enquiry and confirm the new row appears in the target Sheet before running ads.

## Important: deployment URL still required

The `/exec` URL is unique to your Apps Script deployment and was not provided. Therefore `script.js` intentionally still has an empty `googleScriptUrl`. Until the real URL is configured, website enquiries continue to WhatsApp/thank-you flow but are **not** saved to Google Sheets.

If you edit `Code.gs` after deploying, go to **Deploy → Manage deployments → Edit → New version → Deploy**. Saving the editor alone does not update an existing deployed version.

## Google Ads lead form webhook

Configure the Google Ads webhook with the deployed `/exec` URL and the `google_key` value expected by the script. The key is checked server-side; do not put it in `script.js` or any public frontend file. Map `user_column_data` and the campaign/adgroup fields to the names expected by the script.

## Verification checklist

- A website test lead appears as one new row with 20 columns (A:T).
- Name and phone are populated; UTM/GCLID fields are populated when present in the landing URL.
- A Google Ads test webhook returns `status: success` and adds a row with source `google`.
- The script writes to the spreadsheet's **active sheet**. Make the intended lead tab active before deployment/testing.
- Apps Script responses can encounter browser cross-origin restrictions. If the browser cannot read the JSON response, use a same-origin backend/proxy; do not use `no-cors` and falsely show success.
