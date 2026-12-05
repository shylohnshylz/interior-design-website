/* ============================================================
   STUDIO AAROHI — SITE CONFIGURATION  (the ONLY file you must edit)
   ------------------------------------------------------------
   1. GAS_WEB_APP_URL  → paste the Google Apps Script Web App URL
                         (you get this in README, Part 3, Step 8)
   2. API_SECRET       → make up a private password-phrase and use
                         the SAME one inside Code.gs (SHARED_SECRET)
   3. ADMIN_USERNAME / ADMIN_PASSWORD → login for the admin console
                         (/admin page). CHANGE THESE before going live!
   ============================================================ */

const SITE_CONFIG = {
  // ---- Backend (Google Apps Script Web App URL) ----
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbxu4Db_Yjw3xvwBBmMzwCxy41Lohd7hP9AR9I3uVxxBkJccE38EnXMQ9CWFRoBrobO-Rg/exec",

  // ---- Shared secret (must match SHARED_SECRET in Code.gs) ----
  API_SECRET: "shylzsshylohn",

  // ---- Admin console login (change me!) ----
  ADMIN_USERNAME: "admin",
  ADMIN_PASSWORD: "design",

  // ---- Contact details shown on the site ----
  BUSINESS_NAME: "Studio Aarohi",
  CONTACT_EMAIL: "hello@studioaarohi.example",
  CONTACT_PHONE: "+91 98765 43210",
  CONTACT_ADDRESS: "No. 12, 2nd Street, Anna Nagar, Chennai, Tamil Nadu 600040"
};
