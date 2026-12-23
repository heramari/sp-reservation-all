# app/emails/registration.py
from html import escape
from .base import BRAND_BUTTON, FONT, FRONTEND_URL, one_line, render_email_layout, send_email


def send_new_registration_email(
    admin_emails: list[str],
    user_name: str,
    user_email: str,
    classification: str = "",
    degree_program: str = "",
    approvals_url: str | None = None,
    avatar_url: str = "",
) -> None:
    """Sends a Gmail SMTP notification to all admins when a new user registers."""
    name = one_line(user_name)
    email = one_line(user_email)
    classification = one_line(classification)
    degree_program = one_line(degree_program)
    url = approvals_url or f"{FRONTEND_URL.rstrip('/')}/approvals"

    safe_name = escape(name)
    safe_email = escape(email)
    safe_avatar = escape(avatar_url, quote=True) if avatar_url else ""
    initial = escape(name[:1].upper() or "?")

    if safe_avatar:
        avatar_html = (
            f'<img src="{safe_avatar}" alt="{safe_name}" width="44" height="44" '
            f'style="display:block;width:44px;height:44px;border-radius:50%;'
            f'object-fit:cover;border:1px solid #e2ece7;" />'
        )
    else:
        avatar_html = (
            f'<div style="width:44px;height:44px;line-height:44px;border-radius:50%;'
            f"background-color:{BRAND_BUTTON};color:#ffffff;text-align:center;"
            f'font-size:18px;font-weight:700;font-family:{FONT};">{initial}</div>'
        )

    # Plain text line: "BS Computer Science • Undergraduate Student" (or whichever fields exist)
    meta_parts = [p for p in (degree_program, classification) if p]
    meta_html = (
        f'<div style="margin-top:4px;font-size:13px;color:#64748b;word-break:break-word;">'
        f'{escape(" • ".join(meta_parts))}'
        f"</div>"
        if meta_parts
        else ""
    )

    body_html = f"""
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fcfa;border:1px solid #e2ece7;border-radius:12px;">
      <tr>
        <td width="44" valign="top" style="padding:16px 0 16px 16px;">{avatar_html}</td>
        <td valign="top" style="padding:16px;font-family:{FONT};">
          <div style="font-size:16px;font-weight:700;color:#0f172a;word-break:break-word;">{safe_name}</div>
          <div style="margin-top:2px;font-size:14px;color:#475569;word-break:break-all;">{safe_email}</div>
          {meta_html}
        </td>
      </tr>
    </table>
    <p style="margin:22px 0 0;text-align:center;font-size:14px;line-height:1.6;color:#475569;">
      This user has submitted their registration and cannot sign in until an admin reviews and approves their request.
    </p>
    """

    html = render_email_layout(
        title="New registration request",
        preview_text=f"{name} is waiting for your approval.",
        eyebrow="New registration request",
        heading=f"{name} is waiting for your approval",
        body_html=body_html,
        button_label="Review Request",
        button_url=url,
        footer_text="You are receiving this email because you are an admin of ABTLabReserve.",
    )
    send_email(admin_emails, f"[ABTLabReserve] New Registration: {name}", html)