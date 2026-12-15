function doPost(e) {
  var lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    var sheet = SpreadsheetApp
      .getActiveSpreadsheet()
      .getActiveSheet();

    var p = (e && e.parameter) ? e.parameter : {};

    // Support JSON submissions also
    if (e && e.postData && e.postData.contents &&
        e.postData.type &&
        e.postData.type.indexOf("application/json") !== -1) {
      p = Object.assign({}, p, JSON.parse(e.postData.contents));
    }

    // --- 1. GOOGLE ADS LEAD FORM WEBHOOK HANDLER ---
    if (p.google_key !== undefined || p.user_column_data !== undefined) {
      if (p.google_key !== "navrang2026") {
        throw new Error("Invalid Google Ads Webhook Key");
      }

      var gName = "";
      var gPhone = "";
      var gEmail = "";
      var cols = p.user_column_data || [];

      for (var j = 0; j < cols.length; j++) {
        var colId = (cols[j].column_id || "").toUpperCase();
        var colName = (cols[j].column_name || "").toLowerCase();
        if (colId === "FULL_NAME" || colName.indexOf("name") !== -1) {
          gName = String(cols[j].string_value || "").trim();
        }
        if (colId === "PHONE_NUMBER" || colName.indexOf("phone") !== -1) {
          gPhone = String(cols[j].string_value || "").replace(/^\+/, "").trim();
        }
        if (colId === "EMAIL" || colName.indexOf("email") !== -1) {
          gEmail = String(cols[j].string_value || "").trim();
        }
      }

      var gMsg = p.is_test ? "Google Lead Form (TEST)" : "Google Lead Form";

      sheet.appendRow([
        new Date(),
        gName,
        gPhone,
        gEmail,
        gMsg,
        "google",
        "cpc",
        "elan_the_emperor",
        "",
        p.creative_id ? String(p.creative_id) : "",
        p.gcl_id || "",
        "",
        "",
        p.campaign_id ? String(p.campaign_id) : "24593717880",
        p.adgroup_id ? String(p.adgroup_id) : "202146655626",
        "",
        "",
        "",
        "g",
        "https://www.navrangrealty.com/elan-the-emperor"
      ]);

      return ContentService
        .createTextOutput(JSON.stringify({
          status: "success",
          message: "Google Lead Form saved successfully"
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // --- 2. LANDING PAGE FORM HANDLER (UNCHANGED) ---
    function getValue() {
      for (var i = 0; i < arguments.length; i++) {
        var key = arguments[i];

        if (p[key] !== undefined && p[key] !== "") {
          return String(p[key]).trim();
        }
      }
      return "";
    }

    var name = getValue("name", "Name");
    var phone = getValue("phone", "Phone", "mobile", "Mobile");

    if (!name || !phone) {
      throw new Error("Name and phone are required");
    }

    // Save in exactly the same order as Sheet columns A:T
    sheet.appendRow([
      new Date(),
      name,
      phone,
      getValue("email", "Email"),
      getValue("message", "Message"),
      getValue("utm_source"),
      getValue("utm_medium"),
      getValue("utm_campaign"),
      getValue("utm_term"),
      getValue("utm_content"),
      getValue("gclid"),
      getValue("gbraid"),
      getValue("wbraid"),
      getValue("campaign_id"),
      getValue("adgroup_id"),
      getValue("keyword"),
      getValue("matchtype"),
      getValue("device"),
      getValue("network"),
      getValue("landing_page")
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "success",
        message: "Lead saved successfully"
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "error",
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}
