import type { EligibleCourseSummary } from '@/client';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatMeetings } from '../lib/formatMeetings';

export function CourseCard({ course }: { course: EligibleCourseSummary }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{course.code}</CardDescription>
        <CardTitle>{course.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{course.credits} credits</Badge>
          <span className="text-muted-foreground">
            {formatMeetings(course.meetings)}
          </span>
        </div>
        <p className="text-muted-foreground">
          {course.prerequisites.length === 0
            ? 'No prerequisites'
            : `Prerequisites: ${course.prerequisites.join(', ')}`}
        </p>
      </CardContent>
    </Card>
  );
}
