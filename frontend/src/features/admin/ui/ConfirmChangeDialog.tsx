import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import type { Confirmation } from '../lib/changes';

type ConfirmChangeDialogProps = {
  /** What to confirm; the dialog is open while there is something. */
  confirmation: Confirmation | undefined;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmChangeDialog({
  confirmation,
  onConfirm,
  onCancel,
}: ConfirmChangeDialogProps) {
  return (
    <AlertDialog
      open={confirmation !== undefined}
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
            {confirmation?.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            {confirmation?.description}
          </AlertDialogDescription>
        </div>
        <div className="flex justify-end gap-2">
          <AlertDialogClose className={buttonVariants({ variant: 'outline' })}>
            Cancel
          </AlertDialogClose>
          <AlertDialogClose value="confirm" className={buttonVariants()}>
            {confirmation?.confirmLabel}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
