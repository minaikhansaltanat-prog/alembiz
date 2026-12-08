import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  /** Small marker shown after the title (e.g. a TODO pill for text that waits for confirmation). */
  mark?: ReactNode;
  id?: string;
  className?: string;
  as?: "h1" | "h2";
};

export function SectionHead({ eyebrow, title, lead, mark, id, className = "", as: Tag = "h2" }: Props) {
  return (
    <header className={`max-w-3xl ${className}`}>
      <p className="eyebrow" data-reveal>
        {eyebrow}
      </p>
      <Tag id={id} className="h2 mt-4" data-reveal style={{ "--reveal-delay": "70ms" } as React.CSSProperties}>
        {title}
        {mark ? <span className="ms-3 align-middle">{mark}</span> : null}
      </Tag>
      {lead ? (
        <p className="lead mt-5 max-w-2xl" data-reveal style={{ "--reveal-delay": "140ms" } as React.CSSProperties}>
          {lead}
        </p>
      ) : null}
    </header>
  );
}
