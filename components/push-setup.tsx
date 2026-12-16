"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removePushAction, savePushAction, sendTestPushAction } from "@/app/push-actions";
import { applicationServerKey, pushSupport, toSavedPhone } from "@/lib/push-client";

type Mode = "checking" | "unsupported" | "needs-install" | "blocked" | "off" | "on";

// The "Alerts on this phone" card: turn phone alerts on or off, and send yourself a test.
export function PushSetup() {
  const [mode, setMode] = useState<Mode>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const support = pushSupport();
      if (support !== "ready") return setMode(support);
      if (Notification.permission === "denied") return setMode("blocked");
      if (Notification.permission !== "granted") return setMode("off");
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      if (!cancelled) setMode(existing ? "on" : "off");
    };
    void check();
    return () => {
      cancelled = true;
    };
  }, []);

  const turnOn = async () => {
    setBusy(true);
    setMessage(null);
    try {
      // This must happen straight after a tap, or phones refuse to show the permission question.
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMode(permission === "denied" ? "blocked" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey() }));
      const phone = toSavedPhone(subscription);
      if (!phone) throw new Error("This phone did not give an alert address.");
      const result = await savePushAction(phone);
      if (result.error) {
        await subscription.unsubscribe();
        setMessage(result.error);
        setMode("off");
        return;
      }
      setMode("on");
      setMessage("Alerts are on for this phone.");
    } catch {
      setMessage("Could not turn on alerts. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await removePushAction(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setMode("off");
      setMessage("Alerts are off for this phone.");
    } catch {
      setMessage("Could not turn off alerts. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setBusy(true);
    setMessage(null);
    const result = await sendTestPushAction();
    setMessage(result.error ?? "Test sent. It should arrive in a few seconds.");
    setBusy(false);
  };

  return (
    <div className="rounded-3xl bg-surface p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent-tint text-accent">
          {mode === "on" ? <Bell size={20} aria-hidden="true" /> : <BellOff size={20} aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">Phone alerts</p>

          {mode === "checking" ? <p className="mt-1 text-sm text-muted">Checking this phone…</p> : null}

          {mode === "unsupported" ? (
            <p className="mt-1 text-sm text-muted">
              This browser cannot receive alerts. Try Chrome on Android, or Safari on iPhone with ClassDesk added to your Home Screen.
            </p>
          ) : null}

          {mode === "needs-install" ? (
            <p className="mt-1 text-sm text-muted">
              iPhones only allow alerts for apps on the Home Screen. Tap <Share size={14} className="mx-0.5 inline align-[-2px]" aria-hidden="true" />{" "}
              Share, then Add to Home Screen. Open ClassDesk from there and turn alerts on.
            </p>
          ) : null}

          {mode === "blocked" ? (
            <p className="mt-1 text-sm text-muted">
              Alerts are blocked for ClassDesk. Allow notifications for it in your phone&apos;s Settings, then come back here.
            </p>
          ) : null}

          {mode === "off" ? (
            <>
              <p className="mt-1 text-sm text-muted">Get an alert on this phone when someone replies, even when ClassDesk is closed.</p>
              <Button type="button" className="mt-3" onClick={turnOn} disabled={busy}>
                {busy ? "Turning on…" : "Turn on alerts"}
              </Button>
            </>
          ) : null}

          {mode === "on" ? (
            <>
              <p className="mt-1 text-sm text-muted">On for this phone. You will be alerted about replies and messages.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={sendTest} disabled={busy}>
                  Send a test alert
                </Button>
                <Button type="button" variant="secondary" onClick={turnOff} disabled={busy}>
                  Turn off
                </Button>
              </div>
            </>
          ) : null}

          {message ? (
            <p role="status" className="mt-2 text-sm text-muted">
              {message}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
