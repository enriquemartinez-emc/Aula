import type * as React from 'react';

type SemesterSectionProps = {
  semester: number;
  children: React.ReactNode;
};

export function SemesterSection({ semester, children }: SemesterSectionProps) {
  const headingId = `semester-${semester}`;

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h2 id={headingId} className="text-lg font-medium">
        Semester {semester}
      </h2>
      {children}
    </section>
  );
}
