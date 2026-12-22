import { useState } from 'react';

/**
 * Open state for a collapsible nav group: starts open when the group is active,
 * opens again whenever it becomes active (e.g. after a redirect), and stays user-controlled otherwise.
 */
export function useNavGroupOpen(isActive: boolean) {
  const [open, setOpen] = useState(isActive);
  const [wasActive, setWasActive] = useState(isActive);

  if (isActive !== wasActive) {
    setWasActive(isActive);
    if (isActive) setOpen(true);
  }

  return { open, setOpen };
}
