import { MinusIcon, PlusIcon } from 'lucide-react';
import { Link } from 'react-router';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useNavGroupOpen } from '../hooks/useNavGroupOpen';
import type { ResolvedNavGroup } from '../lib/resolveNavigation';

export function NavGroup({ group }: { group: ResolvedNavGroup }) {
  const { open, setOpen } = useNavGroupOpen(group.isActive);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <SidebarMenuButton render={<CollapsibleTrigger />}>
          {group.title}
          <PlusIcon className="ml-auto group-aria-expanded/menu-button:hidden" />
          <MinusIcon className="ml-auto hidden group-aria-expanded/menu-button:block" />
        </SidebarMenuButton>
        <CollapsibleContent>
          <SidebarMenuSub>
            {group.items.map((item) => (
              <SidebarMenuSubItem key={item.to}>
                <SidebarMenuSubButton
                  isActive={item.isActive}
                  render={<Link to={item.to} />}
                >
                  {item.title}
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}
