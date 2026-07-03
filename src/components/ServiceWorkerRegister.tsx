"use client";

import { useEffect } from "react";

// Registers the service worker that makes push reminders possible. Actual
// subscription (asking the user for permission) happens from the personal-event
// reminder UI, not automatically on every page load.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("Service worker registration failed", err);
      });
    }
  }, []);

  return null;
}
