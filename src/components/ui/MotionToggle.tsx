"use client";

import { useSyncExternalStore } from "react";
import { Zap, ZapOff } from "lucide-react";

const MOTION_KEY = "alembiz-motion";
const MOTION_EVENT = "alembiz:motion";

const subscribe = (notify: () => void) => {
  window.addEventListener(MOTION_EVENT, notify);
  return () => window.removeEventListener(MOTION_EVENT, notify);
};
const isOff = () => document.documentElement.dataset.motion === "off";

// WCAG 2.2.2 / user control: one switch for every entrance, reveal and counter animation on the site.
// The choice lives on <html data-motion="off"> (read by CSS and Counter) and in localStorage; a script in <head> restores it before paint.
export function MotionToggle({ turnOff, turnOn }: { turnOff: string; turnOn: string }) {
  const off = useSyncExternalStore(subscribe, isOff, () => false);

  const toggle = () => {
    const root = document.documentElement;
    const next = !off;
    if (next) root.dataset.motion = "off";
    else delete root.dataset.motion;
    try {
      localStorage.setItem(MOTION_KEY, next ? "off" : "on");
    } catch {
      /* storage can be blocked; the switch still works for this visit */
    }
    window.dispatchEvent(new Event(MOTION_EVENT));
  };

  const label = off ? turnOn : turnOff;
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={toggle}>
      {off ? <ZapOff aria-hidden size={18} /> : <Zap aria-hidden size={18} />}
    </button>
  );
}
