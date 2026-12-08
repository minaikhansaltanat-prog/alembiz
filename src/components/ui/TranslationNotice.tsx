"use client";

import { X } from "lucide-react";
import { useState } from "react";

// Shown for locales whose translation is not finished (TZ 5.2). Dismissible so it never hides a call to action.
export function TranslationNotice({ text, dismiss }: { text: string; dismiss: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="notice" role="status">
      <p>{text}</p>
      <button type="button" className="notice__close" aria-label={dismiss} onClick={() => setOpen(false)}>
        <X aria-hidden size={16} strokeWidth={2.4} />
      </button>
    </div>
  );
}
