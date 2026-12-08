"use client";

import { useEffect } from "react";

/**
 * Registers the minimal service worker that makes the app installable.
 * Only runs in production so `next dev` is never affected by caching.
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    const register = () => {
      if (cancelled) return;
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        // Installation is a progressive enhancement; never block the app.
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  return null;
}
