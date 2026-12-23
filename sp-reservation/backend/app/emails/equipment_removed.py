# app/emails/equipment_removed.py
from html import escape
from .base import FONT, FRONTEND_URL, one_line, render_email_layout, send_email


def _summary_row(label: str, value: str, *, border_bottom: bool = True) -> str:
    border_style = "border-bottom:1px solid #e2e8f0;" if border_bottom else ""
    return f"""
    <tr>
      <td style="padding:12px 0;{border_style}font-family:{FONT};text-align:left;">
        <div style="font-size:12px;font-weight:400;color:#64748b;margin-bottom:3px;">
          {escape(label)}
        </div>
        <div style="font-size:14px;font-weight:600;color:#0f172a;word-break:break-word;">
          {escape(value)}
        </div>
      </td>
    </tr>
    """


def send_equipment_removed_email(
    user_email: str,
    user_name: str,
    equipment_name: str,
    room_name: str,
    activity_name: str,
    schedule_label: str,
    reason: str = "",
    app_url: str | None = None,
) -> None:
    """Notifies a user that an equipment item was removed from their booking (booking remains active)."""
    if not user_email:
        print("SMTP skipped: missing user email.")
        return

    name = one_line(user_name) or "User"
    clean_eq = one_line(equipment_name) or "Equipment"
    clean_room = one_line(room_name) or "Laboratory Room"
    clean_activity = one_line(activity_name) or "Booking"
    clean_schedule = one_line(schedule_label)
    clean_reason = reason.strip()
    url = app_url or FRONTEND_URL.rstrip("/")

    safe_name = escape(name)
    safe_eq = escape(clean_eq)
    safe_reason = escape(clean_reason).replace("\n", "<br>") if clean_reason else ""

    # Split "Dec 23, 2026 • 7:00 AM – 9:00 AM" into Date and Time rows to match the summary layout
    if "•" in clean_schedule:
        date_part, time_part = [part.strip() for part in clean_schedule.split("•", 1)]
        schedule_rows = [
            _summary_row("Date", date_part),
            _summary_row("Time", time_part),
        ]
    else:
        schedule_rows = [_summary_row("Schedule", clean_schedule or "—")]

    rows_html = "".join(
        [
            schedule_rows[0],
            _summary_row("Lab activity", clean_activity),
            _summary_row("Room", clean_room),
            *(schedule_rows[1:]),
            _summary_row("Removed equipment", clean_eq, border_bottom=False),
        ]
    )

    reason_box = (
        f"""
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;background-color:#fffbeb;border:1px solid #fde68a;border-radius:12px;">
          <tr>
            <td style="padding:16px 18px;font-family:{FONT};">
              <div style="font-size:13px;font-weight:700;color:#b45309;margin-bottom:6px;">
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
      Hello <strong style="color:#0f172a;">{safe_name}</strong>, an admin updated your reservation by removing <strong style="color:#0f172a;">{safe_eq}</strong>. Your room booking remains active.
    </p>

    <div style="margin-top:24px;text-align:left;font-family:{FONT};">
      <div style="font-size:18px;font-weight:700;color:#0f172a;margin-bottom:8px;">
        Booking summary
      </div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        {rows_html}
      </table>
    </div>

    {reason_box}

    <p style="margin:22px 0 0;text-align:center;font-size:13px;line-height:1.6;color:#64748b;">
      You may cancel your booking if this update has greatly affected your lab activity. We are sorry for the inconvenience.
    </p>
    """

    html = render_email_layout(
        title="Equipment removed from booking",
        preview_text=f"{clean_eq} was removed from your {clean_room} booking.",
        eyebrow="Booking update",
        eyebrow_color="#64748b",
        heading="Equipment removed from your booking",
        body_html=body_html,
        button_label="Open Lab Calendar",
        button_url=url,
        footer_text="You are receiving this email regarding your ABTLabReserve reservation.",
    )
    send_email(
        [user_email],
        f"[ABTLabReserve] Equipment Removed: {clean_eq}",
        html,
    )