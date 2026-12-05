import { Link } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({
    items = [],
    label,
    defaultOpen = false,
}: {
    items: NavItem[];
    label?: string;
    defaultOpen?: boolean;
}) {
    const { isCurrentUrl } = useCurrentUrl();
    const [open, setOpen] = useState(defaultOpen);

    return (
        <SidebarGroup className="px-2 py-0">
            {label && (
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    className="flex min-h-9 w-full items-center justify-between rounded-lg px-2 text-[10px] font-bold tracking-widest text-foreground/40 uppercase transition-colors hover:bg-muted hover:text-foreground/70 group-data-[collapsible=icon]:hidden"
                >
                    <span>{label}</span>
                    <ChevronDown
                        className={`size-3.5 transition-transform duration-200 ${open ? '' : '-rotate-90'}`}
                    />
                </button>
            )}
            {open && (
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(item.href)}
                                tooltip={{ children: item.title }}
                                className={`group/menu-item min-h-9 rounded-lg transition-all duration-200 ${
                                    isCurrentUrl(item.href)
                                        ? 'bg-white/10 font-bold text-foreground shadow-[0_0_15px_rgba(255,255,255,0.05)]'
                                        : 'text-foreground/50 hover:bg-muted hover:text-foreground'
                                } `}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    className="flex items-center gap-3"
                                >
                                    {item.icon && (
                                        <item.icon
                                            className={`size-4 transition-transform duration-200 group-hover/menu-item:scale-110 ${isCurrentUrl(item.href) ? 'text-foreground' : 'text-foreground/40'}`}
                                        />
                                    )}
                                    <span className="tracking-tight">
                                        {item.title}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            )}
        </SidebarGroup>
    );
}
