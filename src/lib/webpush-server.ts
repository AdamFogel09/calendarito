import "server-only";
import webpush from "web-push";

let configured = false;

function configure() {
  if (configured) return;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    throw new Error("Missing VAPID keys. See README.md for setup.");
  }
  webpush.setVapidDetails("mailto:no-reply@calendarito.app", publicKey, privateKey);
  configured = true;
}

export type PushSubscriptionRecord = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export async function sendPushNotification(
  subscription: PushSubscriptionRecord,
  payload: { title: string; body: string }
): Promise<{ expired: boolean }> {
  configure();
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      },
      JSON.stringify(payload)
    );
    return { expired: false };
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    // 404/410 means the browser unsubscribed or the subscription expired.
    return { expired: statusCode === 404 || statusCode === 410 };
  }
}
