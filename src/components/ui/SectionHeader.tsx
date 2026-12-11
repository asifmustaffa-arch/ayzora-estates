import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
}: SectionHeaderProps) {
  const isCenter = align === 'center';
  return (
    <div
      className={`flex flex-col gap-4 ${
        isCenter ? 'items-center text-center max-w-2xl mx-auto' : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={isCenter ? 'space-y-2.5' : 'max-w-2xl space-y-2.5'}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{eyebrow}</p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-charcoal leading-tight">
          {title}
        </h2>
        {description ? <p className="text-sm sm:text-base text-charcoal-soft leading-relaxed">{description}</p> : null}
      </div>
      {action && !isCenter ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
