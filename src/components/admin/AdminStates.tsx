import type { ReactNode } from 'react';
import { Inbox, Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-ivory-border bg-white py-14 px-6 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-forest-900" />
      <p className="mt-3 text-sm font-medium text-charcoal-soft">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-ivory-border bg-white py-12 px-6 text-center space-y-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ivory text-charcoal-muted border border-ivory-border">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-charcoal">{title}</h3>
      <p className="max-w-md text-sm text-charcoal-soft">{description}</p>
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}
