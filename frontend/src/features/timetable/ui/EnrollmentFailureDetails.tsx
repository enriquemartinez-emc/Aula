import { formatTime } from '@/lib/time';
import type { EnrollmentFailure } from '../lib/enrollmentFailure';

const NOTHING_CHANGED =
  "Nothing was enrolled and your timetable hasn't changed.";

export function EnrollmentFailureDetails({
  failure,
}: {
  failure: EnrollmentFailure;
}) {
  switch (failure.kind) {
    case 'full':
      return (
        <p>
          {failure.courses.join(', ')}{' '}
          {failure.courses.length === 1 ? 'has' : 'have'} no free seats.{' '}
          {NOTHING_CHANGED}
        </p>
      );
    case 'not-eligible':
      return (
        <p>
          {failure.courses.join(', ')}{' '}
          {failure.courses.length === 1 ? "isn't" : "aren't"} available to you
          anymore. {NOTHING_CHANGED}
        </p>
      );
    case 'conflict':
      return (
        <>
          <ul className="list-disc pl-4">
            {failure.conflicts.map((conflict) => (
              <li
                key={`${conflict.course}-${conflict.other}-${conflict.day}-${conflict.start}`}
              >
                {conflict.course} overlaps with{' '}
                {conflict.other ?? 'a course you are already enrolled in'} on{' '}
                {conflict.day} {formatTime(conflict.start)}–
                {formatTime(conflict.end)}
              </li>
            ))}
          </ul>
          <p>{NOTHING_CHANGED}</p>
        </>
      );
    case 'other':
      return <p>{failure.message}</p>;
  }
}
