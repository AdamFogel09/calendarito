import { NextResponse, type NextRequest } from "next/server";
import { fromZonedTime } from "date-fns-tz";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { sendPushNotification } from "@/lib/webpush-server";
import { TIMEZONE } from "@/lib/constants";

export const runtime = "nodejs";

// Vercel automatically sends this header on cron-triggered requests when
// CRON_SECRET is set, so this doubles as auth against manual/public hits.
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // no secret configured yet (local dev) — allow
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  const now = new Date();

  const { data: dueEvents, error } = await supabase
    .from("events")
    .select("id, date, time, personal_events!inner(title, reminder_minutes_before, reminder_sent)")
    .eq("category", "personal")
    .eq("personal_events.reminder_sent", false)
    .not("personal_events.reminder_minutes_before", "is", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const due = (dueEvents ?? []).filter((event) => {
    if (!event.time) return false;
    const personal = Array.isArray(event.personal_events) ? event.personal_events[0] : event.personal_events;
    const eventInstant = fromZonedTime(`${event.date}T${event.time}`, TIMEZONE);
    const reminderInstant = new Date(eventInstant.getTime() - personal.reminder_minutes_before * 60_000);
    return reminderInstant <= now && now <= eventInstant;
  });

  if (due.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const { data: subscriptions } = await supabase.from("push_subscriptions").select("*");
  let sent = 0;

  for (const event of due) {
    const personal = Array.isArray(event.personal_events) ? event.personal_events[0] : event.personal_events;

    for (const subscription of subscriptions ?? []) {
      const { expired } = await sendPushNotification(subscription, {
        title: personal.title,
        body: `Coming up at ${event.time?.slice(0, 5)}`,
      });
      if (expired) {
        await supabase.from("push_subscriptions").delete().eq("id", subscription.id);
      } else {
        sent += 1;
      }
    }

    await supabase.from("personal_events").update({ reminder_sent: true }).eq("event_id", event.id);
  }

  return NextResponse.json({ sent, events: due.length });
}
