import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import { buttonVariants } from '@/components/ui/button';

type DropCourseDialogProps = {
  /** The course to drop; the dialog is open while there is one. */
  course: { code: string; name: string } | undefined;
  onConfirm: () => void;
  onCancel: () => void;
};

export function DropCourseDialog({
  course,
  onConfirm,
  onCancel,
}: DropCourseDialogProps) {
  return (
    <AlertDialog
      open={course !== undefined}
      onOpenChange={(open, details) => {
        if (open) return;
        if (details.returnValue === 'confirm') onConfirm();
        else onCancel();
      }}
    >
      <AlertDialogBackdrop className="fixed inset-0 z-50 bg-black/40" />
      <AlertDialogContent className="fixed top-1/2 left-1/2 z-50 m-0 w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-3xl border bg-popover p-5 text-popover-foreground shadow-lg">
        <div className="space-y-1.5">
          <AlertDialogTitle className="text-base font-semibold">
            Drop {course?.name}?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            You'll give up your seat in {course?.code}. Someone else can take
            it, so you may not get it back.
          </AlertDialogDescription>
        </div>
        <div className="flex justify-end gap-2">
          <AlertDialogClose className={buttonVariants({ variant: 'outline' })}>
            Keep it
          </AlertDialogClose>
          <AlertDialogClose
            value="confirm"
            className={buttonVariants({ variant: 'destructive' })}
          >
            Drop course
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
