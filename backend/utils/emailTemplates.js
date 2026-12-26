const path = require("path");

const BRAND = "#6B4FA0";
const BRAND_DARK = "#5A4189";
const BRAND_SOFT = "#F4F1FA";
const INK = "#1F1B2E";
const MUTED = "#6B6880";
const LINE = "#E6E3EE";
const SURFACE = "#F8F7FB";

// The logo is sent inside the email (cid), so it shows even when the app is not online.
// Put your logo file at backend/assets/logo.png (copy it from frontend/public/logo.png).
const logoAttachment = {
  filename: "logo.png",
  path: path.join(__dirname, "..", "assets", "logo.png"),
  cid: "epibridge-logo",
};

const APP_NAME = "EpiBridge";
const TAGLINE = "Seizure Tracking and Clinician Reporting System";

// Inline styles and tables only: most email apps ignore <style> blocks and modern CSS.
const layout = ({ preheader, title, bodyHtml }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:${SURFACE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SURFACE};padding:32px 12px;">
  <tr><td align="center">
    <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="width:100%;max-width:480px;">
      <tr><td align="center" style="padding:0 0 20px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="padding-right:10px;"><img src="cid:epibridge-logo" width="36" height="36" alt="" style="display:block;border:0;"></td>
          <td style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:bold;color:${INK};">${APP_NAME}</td>
        </tr></table>
      </td></tr>
      <tr><td style="background:#ffffff;border:1px solid ${LINE};border-radius:14px;padding:32px 28px;font-family:Arial,Helvetica,sans-serif;color:${INK};">
        ${bodyHtml}
      </td></tr>
      <tr><td align="center" style="padding:20px 8px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:${MUTED};">
        ${APP_NAME} &middot; ${TAGLINE}<br>
        This message was sent because someone entered your email address in ${APP_NAME}.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

const otpEmail = ({ otp, minutes }) => {
  const subject = `Your ${APP_NAME} verification code`;
  const bodyHtml = `
        <h1 style="margin:0 0 8px 0;font-size:22px;line-height:28px;color:${INK};">Your verification code</h1>
        <p style="margin:0 0 24px 0;font-size:15px;line-height:22px;color:${MUTED};">Enter this code in ${APP_NAME} to continue. It works once and expires in ${minutes} minutes.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td align="center" style="background:${BRAND_SOFT};border:1px solid ${LINE};border-radius:12px;padding:20px 8px;">
            <span style="font-family:'Courier New',Courier,monospace;font-size:34px;line-height:40px;font-weight:bold;letter-spacing:10px;color:${BRAND_DARK};">${otp}</span>
          </td>
        </tr></table>
        <p style="margin:24px 0 0 0;font-size:14px;line-height:21px;color:${MUTED};">If you did not ask for this code, you can ignore this email. Your account stays safe. Never share this code with anyone.</p>`;
  return {
    subject,
    text: `Your ${APP_NAME} verification code is ${otp}. It works once and expires in ${minutes} minutes. If you did not ask for it, ignore this email. Never share this code.`,
    html: layout({ preheader: `Your code is ${otp}. It expires in ${minutes} minutes.`, title: subject, bodyHtml }),
    attachments: [logoAttachment],
  };
};

module.exports = { otpEmail, layout, BRAND };