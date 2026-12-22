import type * as React from 'react';
import { cn } from '@/lib/utils';

// Compound page layout: <Page><PageHeader><PageTitle/><PageDescription/></PageHeader>…</Page>
// A div, not <main>: the app shell already provides the single <main> landmark.

export function Page({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-5xl space-y-6 p-4 md:p-8', className)}
      {...props}
    />
  );
}

export function PageHeader({
  className,
  ...props
}: React.ComponentProps<'header'>) {
  return <header className={cn('space-y-1', className)} {...props} />;
}

export function PageTitle({ className, ...props }: React.ComponentProps<'h1'>) {
  return (
    <h1
      className={cn('text-2xl font-semibold tracking-tight', className)}
      {...props}
    />
  );
}

export function PageDescription({
  className,
  ...props
}: React.ComponentProps<'p'>) {
  return <p className={cn('text-muted-foreground', className)} {...props} />;
}
