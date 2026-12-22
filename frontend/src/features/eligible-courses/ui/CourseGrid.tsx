import type * as React from 'react';
import { cn } from '@/lib/utils';

export function CourseGrid({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}
      {...props}
    />
  );
}
