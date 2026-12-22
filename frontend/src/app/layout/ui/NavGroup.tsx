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

/**
 * Expanded sidebar: a collapsible group with its pages nested underneath.
 * Icon-only sidebar: the nested list can't show, so each page becomes an icon with a tooltip.
 */
export function NavGroup({ group }: { group: ResolvedNavGroup }) {
  const { open, setOpen } = useNavGroupOpen(group.isActive);

  return (
    <>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="group/collapsible group-data-[collapsible=icon]:hidden"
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
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
      {group.items.map((item) => (
        <SidebarMenuItem
          key={item.to}
          className="hidden group-data-[collapsible=icon]:block"
        >
          <SidebarMenuButton
            isActive={item.isActive}
            tooltip={item.title}
            render={<Link to={item.to} />}
          >
            <item.icon />
            <span>{item.title}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </>
  );
}
