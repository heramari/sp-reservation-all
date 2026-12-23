# app/emails/booking_cancellation.py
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


def send_booking_cancelled_email(
    user_email: str,
    user_name: str,
    resource_name: str,
    schedule_label: str,
    reason: str = "",
    app_url: str | None = None,
) -> None:
    """Sends a Gmail SMTP notification when an admin cancels another user's booking."""
    if not user_email:
        print("SMTP skipped: missing user email.")
        return

    name = one_line(user_name) or "User"
    clean_resource = one_line(resource_name) or "Laboratory Booking"
    clean_schedule = one_line(schedule_label)
    clean_reason = reason.strip()
    url = app_url or FRONTEND_URL.rstrip("/")

    safe_name = escape(name)
    safe_reason = escape(clean_reason).replace("\n", "<br>") if clean_reason else ""

    # Split "Room 134a — Microscopy / Imaging" into Room and Lab activity rows
    if "—" in clean_resource:
        room_part, activity_part = [part.strip() for part in clean_resource.split("—", 1)]
        resource_rows = [
            _summary_row("Lab activity", activity_part),
            _summary_row("Room", room_part),
        ]
    else:
        resource_rows = [_summary_row("Reservation", clean_resource)]

    # Split "Dec 23, 2026 • 7:00 AM – 9:00 AM" into Date and Time rows
    if "•" in clean_schedule:
        date_part, time_part = [part.strip() for part in clean_schedule.split("•", 1)]
        rows_html = "".join(
            [
                _summary_row("Date", date_part),
                *resource_rows,
                _summary_row("Time", time_part, border_bottom=False),
            ]
        )
    else:
        rows_html = "".join(
            [
                *resource_rows,
                _summary_row("Schedule", clean_schedule or "—", border_bottom=False),
            ]
        )

    reason_box = (
        f"""
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;">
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
      Hello <strong style="color:#0f172a;">{safe_name}</strong>, an admin has cancelled your reservation on ABTLabReserve.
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
      You can visit the Lab Calendar to book another available time slot. We are sorry for the inconvenience.
    </p>
    """

    html = render_layout = render_email_layout(
        title="Booking cancelled",
        preview_text=f"Your booking for {clean_resource} has been cancelled by an admin.",
        eyebrow="Booking update",
        eyebrow_color="#64748b",
        heading="Your booking was cancelled",
        body_html=body_html,
        button_label="Open Lab Calendar",
        button_url=url,
        footer_text="You are receiving this email regarding your ABTLabReserve reservation.",
    )
    send_email([user_email], f"[ABTLabReserve] Booking Cancelled: {clean_resource}", html)