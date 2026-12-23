# app/emails/base.py
import os
import smtplib
from email.message import EmailMessage
from html import escape

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

BRAND_DARK = "#0b6b36"
BRAND_BRIGHT = "#00b95c"
BRAND_BUTTON = "#00b95c"
FONT = (
    "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "
    "'Segoe UI', Roboto, Arial, Helvetica, sans-serif"
)


def one_line(value: str) -> str:
    """Strip line breaks before placing user input in email headers/subjects."""
    return " ".join(str(value).split())


def send_email(to_emails: list[str], subject: str, html_body: str) -> None:
    """Shared Gmail SMTP sender."""
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if not to_emails or not smtp_user or not smtp_password:
        print("SMTP skipped: missing recipient emails or SMTP credentials.")
        return

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"ABTLabReserve <{smtp_user}>"
    msg["To"] = ", ".join(to_emails)
    msg.set_content(html_body, subtype="html")

    try:
        with smtplib.SMTP_SSL(smtp_host, smtp_port) as server:
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
    except Exception as exc:
        print(f"Failed to send email ({subject}): {exc}")


def render_email_layout(
    *,
    title: str,
    preview_text: str,
    eyebrow: str,
    eyebrow_color: str = "#64748b",
    heading: str,
    body_html: str,
    button_label: str,
    button_url: str,
    footer_text: str,
) -> str:
    """Shared ABTLabReserve HTML email shell."""
    safe_title = escape(title)
    safe_preview = escape(preview_text)
    safe_eyebrow = escape(eyebrow)
    safe_heading = escape(heading)
    safe_label = escape(button_label)
    safe_url = escape(button_url, quote=True)
    safe_footer = escape(footer_text)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>{safe_title}</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');
</style>
</head>
<body style="margin:0;padding:0;background-color:#eef9f6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
  {safe_preview}
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
  style="background-color:#eef9f6;background-image:linear-gradient(135deg,#e3f2fd 0%,#e8f8f5 50%,#eefcf4 100%);">
  <tr>
    <td align="center" style="padding:48px 16px;">
      <table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:520px;">
        <tr>
          <td align="center" style="padding:0 0 22px;font-family:{FONT};">
            <span style="font-size:28px;font-weight:700;letter-spacing:-0.4px;color:#334155;">ABTLab</span><span style="font-size:28px;font-weight:700;letter-spacing:-0.4px;color:{BRAND_BRIGHT};">Reserve</span>
          </td>
        </tr>
        <tr>
          <td style="background-color:#ffffff;border:1px solid #e2eef2;border-radius:16px;padding:32px 28px;box-shadow:0 10px 25px rgba(15,42,26,0.06);font-family:{FONT};">
            <p style="margin:0 0 8px;text-align:center;font-size:13px;font-weight:600;color:{eyebrow_color};">
              {safe_eyebrow}
            </p>
            <h1 style="margin:0 0 18px;text-align:center;font-size:22px;line-height:1.35;font-weight:700;color:#0f172a;">
              {safe_heading}
            </h1>
            {body_html}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 4px;">
              <tr>
                <td align="center" bgcolor="{BRAND_BUTTON}" style="border-radius:10px;">
                  <a href="{safe_url}" target="_blank" style="display:block;padding:13px 24px;border-radius:10px;font-family:{FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">{safe_label}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:20px 12px 0;font-family:{FONT};font-size:12px;line-height:1.6;color:#64748b;">
            {safe_footer}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
"""