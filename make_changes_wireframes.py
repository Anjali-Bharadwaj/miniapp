"""Mini App wireframes for the changes missing from 'GS House Manager Mini App wireframes.html' (same look as its prototype)."""
import html
e = html.escape
def card(*c): return '<div class="card">' + "".join(c) + "</div>"
def h(t): return f'<div class="h">{t}</div>'
def row(a, b="", pill=None): return f'<div class="row"><div><b>{a}</b><small>{b}</small></div>' + (f'<span class="pill {pill[1]}">{pill[0]}</span>' if pill else "") + "</div>"
def chips(items, on=None): return '<div class="chips">' + "".join(f'<span class="chip{" on" if x == on else ""}">{x}</span>' for x in items) + "</div>"
def inp(label, val="", ph=""): return f'<label>{label}</label><div class="inp">{val or "<i>" + ph + "</i>"}</div>'
def btn(t, kind="p"): return f'<div class="btn {kind}">{t}</div>'
def note(t): return f'<p class="note">{t}</p>'
def toast(t): return f'<div class="toast">{t}</div>'
B = [
("DRV-1 · Trip steps in the right order", "Driver", "My trips", [
  note("Fix: steps were Started → Dropped off → Picked up. Correct order is Started → Picked up → Dropped off."),
  card(h("School pickup → piano class"), "<small>Pick-up 15:30 · Drop 15:50</small>",
       row("Assigned", "14:52", ("Done", "g")), row("Started", "15:12", ("Done", "g")), row("Picked up", "15:38", ("Done", "g")), row("Dropped off", "", ("Next", "b"))),
  btn("Confirm dropped off"), btn("Report a problem", "s"), note("Several trips: the list shows each trip with progress (2/4). Finishing one returns to the list.")]),
("DRV-2 · Report a problem: typed note, then back to trips", "Driver", "Report a problem", [
  card(h("What happened?"), chips(["Delayed", "Child not at gate", "Vehicle problem", "Other"], "Child not at gate"),
       inp("Note (required)", "Waited 10 min at gate B, school says class is running late")), btn("Send to House Manager"),
  note("Child not at gate and Vehicle problem go to the HM as <b>urgent</b>. No preset delay is assumed. After sending, the app returns to <b>My trips</b>.")]),
("STAFF-1 · Several photos (scanner style)", "Housekeeping", "Task", [
  card(h("Clean sofa and chairs"), "<small>First floor › Master bedroom · due 12:00</small>"),
  card(h("Photos (2)"), '<div class="thumbs"><span>📷 1</span><span>📷 2</span><span class="add">+</span></div>', btn("➕ Add another photo", "s"), btn("↩ Retake last", "s")),
  btn("✅ Finish & mark done"), note("Photos are required before Mark done. Back on <b>My tasks</b> the task shows Waiting check.")]),
("STAFF-2 · Report an issue: Other = typed note", "Housekeeping", "Report an issue", [
  card(h("What's the issue?"), chips(["Damage", "Supplies needed", "Room occupied", "Safety hazard", "Other"], "Other"), inp("Room or area", "Guest bath"), inp("Describe the issue (required for Other)", "Shower drain blocked")),
  btn("Send to House Manager"), note("Safety hazards are still sent as urgent alerts.")]),
("MGR-1 · Issues from staff (actions notify staff)", "House Manager", "Issues", [
  card(h("Room occupied · Guest bath"), "<small>from Meena · 11:58 · “Guest inside, cannot clean now”</small>", chips(["Move to later", "Skip today", "Raise Facilities job", "Reassign", "Noted"])),
  toast("Moved to later. Meena has been told."), note("Each action sends the staff member a notification (bot message + badge in the app). “Raise Facilities job” asks for a typed description and creates a job for Facilities.")]),
("MGR-2 · Assign trip & visitor notice (typed + confirm)", "House Manager", "Assign trip", [
  card(h("New trip"), chips(["Ravi", "Arjun", "Sanjay"], "Ravi"), inp("Time and route", "17:00 · gym pickup")), btn("Review"),
  card(h("Confirm"), "<small>Trip for <b>Ravi</b>: 17:00 · gym pickup</small>"), btn("✅ Confirm & send to driver"),
  card(h("Visitor notice"), inp("Name", "Mr R. Kumar"), inp("Arrival time · vehicle", "16:30 · KA-09-MX-4410"), chips(["Gate 1", "Gate 2"], "Gate 1")), btn("Send to Security privately")]),
("MGR-3 · Morning summary (final)", "House Manager", "Morning summary", [
  card(h("Wed 10 Dec"), row("Due today", "", ("42", "b")), row("Overdue", "tap to see", ("2", "r")), row("Floor inspections pending", "", ("4 floors", "b")), row("Family trips", "tap to see", ("2", "b")), row("Visitors expected", "tap to see", ("1", "b")), row("Maintenance open", "", ("1 job", "b")), row("Provisions low", "", ("2 items", "b")), row("Generator fuel", "", ("47%", "g"))),
  note("Also sent to the HM in the bot as the morning summary message.")]),
("SEC-1 · Visitor: Acknowledge · Arrived · Left · Access issue", "Security", "Expected visitors", [
  card(h("16:30 · Gate 1"), "<small>Mr R. Kumar · KA-09-MX-4410</small>", btn("Acknowledge", "s"), btn("Arrived", "s"), btn("Left (after Arrived)", "s"), btn("Access issue", "d")),
  card(h("Access issue"), inp("Describe the issue (required)", "Visitor came in a different car, not on the notice")), btn("Send urgent alert to HM"), note("Arrived and Left timestamps go to the House Manager.")]),
("FAC-1 · Jobs: Can't do needs a reason; Back to my jobs", "Facilities", "Job", [
  card(h("Fix tap leaking under the guest bath sink"), "<small>Ground floor › Guest bath · due today</small>", btn("Accept"), btn("Can’t do", "d")),
  card(h("Can’t do"), inp("Why? (required)", "Need a new cartridge, not in stock")), btn("Send to House Manager"),
  card(h("After Mark done"), "<small>Waiting for House Manager. Only the HM can close this job.</small>"), btn("Back to my jobs", "s"), note("“Show rework example” removed.")]),
("ADM-1 · Holidays & exceptions, staff add with reason", "Admin", "Setup", [
  card(h("Holidays and exceptions"), row("25 Dec", "Christmas — reduced staff"), row("1 Jan", "New Year — deep clean paused")), btn("Add holiday / exception", "s"),
  card(h("Add person"), inp("Name and role", "Kavya · Housekeeping"), inp("Telegram ID", "5xxxxxxxxx"), inp("Reason (required)", "New hire")), btn("Save · logged in audit"),
  note("Every Setup button opens a screen; every change needs a reason and appears in Audit history (paged, append-only).")]),
("OWN-1 · Owner: reports delivered automatically", "Owner", "Overview", [
  card(h("Delivery schedule (IST)"), row("Daily report", "in the bot chat", ("20:00", "b")), row("Weekly review", "in the bot chat", ("Sun 20:00", "b")), row("Critical exceptions", "immediately", ("Instant", "r"))),
  card(h("Exceptions"), row("Terrace clean failed 3 times", "Manager has reassigned it", ("Repeat", "r"))),
  note("Reports can still be opened on demand in the app (Reports tab). No routine completion messages.")]),
("BOT-1 · Opening the Mini App from the bot", "GS House Manager", "bot chat", [
  '<div class="m b">Welcome, <b>Meena</b>!<br>Role: <b>Housekeeping</b><br>Tap <b>Open app</b> below.</div>', btn("Open app  (menu button)", "p"),
  note("The bot keeps notifications and quick replies; the Mini App is for the full task flow. Unregistered accounts see “You’re not registered” with their Telegram ID.")]),
]
CSS = """html{background:#f5f4ef;font:14px/1.4 Inter,system-ui,sans-serif}body{margin:0;padding:48px;display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start}
.board h2{margin:0 0 12px;font-size:13px;font-weight:500;color:#6b6a68}.ph{width:390px;height:844px;display:flex;flex-direction:column;background:#F2F3F5;color:#111827;box-shadow:0 1px 3px rgba(0,0,0,.12);overflow:hidden}
.top{height:52px;flex:none;background:#fff;border-bottom:1px solid #E3E5E8;display:flex;align-items:center;justify-content:center;font-weight:600}.who{padding:8px 16px;font-size:12px;color:#4B5563;background:#fff;border-bottom:1px solid #E3E5E8}
.body{flex:1;overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:10px}.card{background:#fff;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px}
.h{font-weight:600}small{color:#4B5563;display:block}.row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;border-top:1px solid #F0F1F3}.row:first-of-type{border-top:0}
.pill{font-size:11px;font-weight:600;padding:4px 8px;border-radius:999px;background:#F3F4F6;color:#374151;white-space:nowrap}.pill.g{background:#DCFCE7;color:#166534}.pill.b{background:#DBEAFE;color:#1E40AF}.pill.r{background:#FEE2E2;color:#991B1B}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{padding:8px 12px;border-radius:999px;background:#fff;border:1px solid #D1D5DB;font-size:13px}.chip.on{background:#2563EB;border-color:#2563EB;color:#fff}.card .chip{background:#F9FAFB}.card .chip.on{background:#2563EB}
label{font-size:12px;color:#4B5563;margin-top:4px}.inp{border:1px solid #D1D5DB;border-radius:10px;padding:10px;background:#fff;min-height:20px}.inp i{color:#9CA3AF}
.btn{height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:600}.p{background:#2563EB;color:#fff}.s{background:#fff;border:1px solid #D1D5DB;color:#111827}.d{background:#FEE2E2;color:#991B1B}
.note{font-size:12px;color:#6B7280;margin:0}.toast{background:#111827;color:#fff;border-radius:10px;padding:10px 12px;font-size:13px}.thumbs{display:flex;gap:8px}.thumbs span{width:64px;height:64px;border-radius:10px;background:#E5E7EB;display:flex;align-items:center;justify-content:center}.thumbs .add{border:1.5px dashed #9CA3AF;background:#fff;font-size:22px}
.m{max-width:82%;background:#fff;border-radius:14px 14px 14px 4px;padding:8px 10px;box-shadow:0 1px 1px rgba(0,0,0,.14)}"""
out = "".join(f'<section class="board"><h2>{e(t)}</h2><div class="ph"><div class="top">{e(ti)}</div><div class="who">{e(who)}</div><div class="body">{"".join(c)}</div></div></section>' for t, who, ti, c in B)
open("../GS House Manager Mini App - changes to add.html", "w").write(f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>GS House Manager Mini App – changes to add</title><style>{CSS}</style></head><body>{out}</body></html>')
print(len(B), "boards")
