import { Link } from 'react-router';
import type { StudentRow } from '@/client';
import { cn } from '@/lib/utils';

type StudentsTableProps = {
  students: StudentRow[];
  isUpdating: boolean;
  onOpen: (studentId: number) => void;
};

const CELL = 'px-4 py-2.5';

export function StudentsTable({
  students,
  isUpdating,
  onOpen,
}: StudentsTableProps) {
  return (
    <div
      className={cn(
        'overflow-x-auto rounded-3xl border bg-card shadow-sm transition-opacity',
        isUpdating && 'opacity-60',
      )}
      aria-busy={isUpdating}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">Students</caption>
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            <th scope="col" className={cn(CELL, 'font-medium')}>
              Name
            </th>
            <th scope="col" className={cn(CELL, 'font-medium')}>
              Email
            </th>
            <th scope="col" className={cn(CELL, 'text-right font-medium')}>
              Semester
            </th>
            <th scope="col" className={cn(CELL, 'text-right font-medium')}>
              To grade
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {students.map((student) => (
            // The whole row opens the student for a pointer; the link is what the keyboard reaches.
            <tr
              key={student.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onOpen(student.id)}
            >
              <th scope="row" className={cn(CELL, 'text-left font-medium')}>
                <Link
                  to={`/admin/students/${student.id}`}
                  className="underline-offset-4 hover:underline"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onOpen(student.id);
                  }}
                >
                  {student.name}
                </Link>
              </th>
              <td className={cn(CELL, 'text-muted-foreground')}>
                {student.email}
              </td>
              <td className={cn(CELL, 'text-right tabular-nums')}>
                {student.currentSemester}
              </td>
              <td className={cn(CELL, 'text-right tabular-nums')}>
                {student.coursesToGrade || '–'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
