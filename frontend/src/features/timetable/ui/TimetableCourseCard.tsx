import { GripVertical, Plus } from 'lucide-react';
import type { EligibleCourseSummary } from '@/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatMeetings } from '@/lib/formatMeetings';
import { cn } from '@/lib/utils';
import { useCourseDrag } from '../hooks/useCourseDrag';

type TimetableCourseCardProps = {
  course: EligibleCourseSummary;
  isPlaced: boolean;
  onAdd: (courseId: number) => void;
  onRemove: (courseId: number) => void;
};

export function TimetableCourseCard({
  course,
  isPlaced,
  onAdd,
  onRemove,
}: TimetableCourseCardProps) {
  const { cardRef, handleRef, handleProps, isDragging } = useCourseDrag(
    course.id,
    isPlaced,
  );

  return (
    <Card ref={cardRef} size="sm" className={cn(isDragging && 'opacity-40')}>
      <CardContent className="flex items-start gap-2">
        <Button
          ref={handleRef}
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={isPlaced}
          aria-label={`Drag ${course.code} onto the calendar`}
          className="mt-0.5 cursor-grab touch-none"
          {...handleProps}
        >
          <GripVertical />
        </Button>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium">
            <span className="text-muted-foreground">{course.code}</span>{' '}
            {course.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatMeetings(course.meetings)}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="secondary">{course.credits} credits</Badge>
            {isPlaced ? (
              <>
                <Badge>In your timetable</Badge>
                <Button
                  variant="outline"
                  size="xs"
                  aria-label={`Remove ${course.code} from your timetable`}
                  onClick={() => onRemove(course.id)}
                >
                  Remove
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="xs"
                aria-label={`Add ${course.code} to your timetable`}
                onClick={() => onAdd(course.id)}
              >
                <Plus />
                Add
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
