/* Forrest Yoga Chicago — site settings
 *
 * Leave these blank to use the local sample schedule and email-app fallbacks.
 * Full setup steps are in setup/README.md.
 */
window.FYC_CONFIG = {
  // Published Google Sheet CSV URL for the public Schedule tab.
  // Example: https://docs.google.com/spreadsheets/d/e/.../pub?gid=0&single=true&output=csv
  scheduleCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRsbPgqNezr_Dq9P_XbN0YB-WPNMNNiTB2OMgp0VsZX8pGNjK7o4SogCTFb4DzngrqRBC5xWbszrMqy/pub?gid=0&single=true&output=csv",

  // Google Apps Script Web App URL ending in /exec.
  // Enables automatic ProtonMeet link emails and newsletter collection.
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbwhb_3b00OEhtssO754g1_VVHTFcPcm5eKWoH0Jh3zYabHsKwI2ibLWA90jV_IRPhNqSA/exec",

  // Show the bundled sample week until the real sheet is connected.
  demo: false
};
