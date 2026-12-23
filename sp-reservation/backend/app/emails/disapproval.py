# app/emails/disapproval.py
from html import escape
from .base import FONT, FRONTEND_URL, one_line, render_email_layout, send_email


def send_disapproval_email(
    user_email: str,
    user_name: str,
    reason: str = "",
    app_url: str | None = None,
) -> None:
    """Sends a Gmail SMTP notification to a user when their registration is disapproved."""
    if not user_email:
        print("SMTP skipped: missing user email.")
        return

    name = one_line(user_name) or "User"
    clean_reason = reason.strip()
    url = app_url or FRONTEND_URL.rstrip("/")
    safe_name = escape(name)
    safe_reason = escape(clean_reason).replace("\n", "<br>") if clean_reason else ""

    reason_box = (
        f"""
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;">
          <tr>
            <td style="padding:16px 18px;font-family:{FONT};">
              <div style="font-size:13px;font-weight:700;color:#b91c1c;margin-bottom:6px;">
                Reason from Admin
              </div>
              <div style="font-size:14px;line-height:1.6;color:#374151;word-break:break-word;">
                {safe_reason}
              </div>
            </td>
          </tr>
        </table>
        """
        if clean_reason
        else ""
    )

    body_html = f"""
    <p style="margin:0;text-align:center;font-size:14px;line-height:1.6;color:#475569;">
      Hello <strong style="color:#0f172a;">{safe_name}</strong>, thank you for registering on ABTLabReserve. Unfortunately, the admin has disapproved your registration request at this time.
    </p>
    {reason_box}
    <p style="margin:22px 0 0;text-align:center;font-size:13px;line-height:1.6;color:#64748b;">
      If you believe this was a mistake, please contact the laboratory admin or sign in again.
    </p>
    """

    html = render_email_layout(
        title="Registration request update",
        preview_text="Update regarding your ABTLabReserve registration request.",
        eyebrow="Registration status update",
        heading="Your request was not approved",
        body_html=body_html,
        button_label="Return to ABTLabReserve",
        button_url=url,
        footer_text="You are receiving this email regarding your ABTLabReserve account registration.",
    )
    send_email([user_email], "[ABTLabReserve] Registration Request Update", html)