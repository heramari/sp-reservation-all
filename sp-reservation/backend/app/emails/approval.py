# app/emails/approval.py
from html import escape
from .base import BRAND_DARK, FONT, FRONTEND_URL, one_line, render_email_layout, send_email


def send_approval_email(
    user_email: str,
    user_name: str,
    app_url: str | None = None,
) -> None:
    """Sends a Gmail SMTP notification to a user when their registration is approved."""
    if not user_email:
        print("SMTP skipped: missing user email.")
        return

    name = one_line(user_name) or "User"
    url = app_url or FRONTEND_URL.rstrip("/")
    safe_name = escape(name)

    body_html = f"""
    <p style="margin:0;text-align:center;font-size:14px;line-height:1.6;color:#475569;">
      Hello <strong style="color:#0f172a;">{safe_name}</strong>, your registration request has been approved by an admin.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;text-align:center;font-family:{FONT};font-size:14px;line-height:1.6;color:{BRAND_DARK};">
          Your account is approved. You can sign in to view laboratory rooms, check equipment availability, and submit reservations.
        </td>
      </tr>
    </table>
    """

    html = render_email_layout(
        title="Registration approved",
        preview_text="Your ABTLabReserve account has been approved. You can now sign in.",
        eyebrow="Registration approved",
        eyebrow_color=BRAND_DARK,
        heading="Welcome to ABTLabReserve!",
        body_html=body_html,
        button_label="Sign In to ABTLabReserve",
        button_url=url,
        footer_text="You are receiving this email because your ABTLabReserve account was approved.",
    )
    send_email([user_email], "[ABTLabReserve] Your Registration Has Been Approved!", html)