import { Link, usePage } from '@inertiajs/react';

import {
    LayoutGrid,
    AlertCircle,
    Settings,
    UserPlus,
    KeyRound,
    Building2,
    ShieldCheck,
    Radar,
    BellRing,
    Code2,
    GitPullRequest,
    Boxes,
    GitBranch,
    FileCheck,
    Sparkles,
    Target,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { PageProps } from '@/types';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { props } = usePage<PageProps>();
    const teamSlug = props.currentTeam?.slug || '';
    const isInstanceOperator = props.auth?.isInstanceOperator;

    const projects = (props as any).projects || [];
    const currentProject = (props as any).currentProject;
    const projectSlug =
        currentProject?.slug || (projects.length > 0 ? projects[0].slug : '');

    const currentPeriod = (props as any).period || '1h';
    const from = (props as any).from;
    const to = (props as any).to;

    const withPeriod = (url: string) => {
        if (!url || url === '#' || url.startsWith('http')) {
            return url;
        }

        const [base, query] = url.split('?');
        const searchParams = new URLSearchParams(query || '');

        searchParams.set('period', currentPeriod);

        if (from) {
            searchParams.set('from', from);
        }

        if (to) {
            searchParams.set('to', to);
        }

        return `${base}?${searchParams.toString()}`;
    };

    const dashboardUrl = projectSlug
        ? withPeriod(`/${teamSlug}/${projectSlug}/dashboard`)
        : teamSlug
          ? `/${teamSlug}/projects/create`
          : '/';

    const workspaceNavItems: NavItem[] = [
        {
            title: 'Team',
            href: `/settings/teams/${teamSlug}`,
            icon: UserPlus,
        },
        {
            title: 'Project Settings',
            href: `/${teamSlug}/${projectSlug}/settings`,
            icon: Settings,
        },
    ];

    // Everything below links to a shared "coming soon" placeholder until its
    // own module is built — grouped to match the product's new focus rather
    // than the old speculative nav tree.
    const comingSoon = (feature: string) =>
        `/${teamSlug}/${projectSlug}/coming-soon?feature=${encodeURIComponent(feature)}`;

    const platformNavItems: NavItem[] = [
        {
            title: 'Assets',
            href: `/${teamSlug}/${projectSlug}/assets`,
            icon: Building2,
        },
        {
            title: 'Vulnerability Scans',
            href: comingSoon('Vulnerability Scans'),
            icon: ShieldCheck,
        },
        {
            title: 'Threat Monitoring',
            href: comingSoon('Threat Monitoring'),
            icon: Radar,
        },
        {
            title: 'Alerts & Incidents',
            href: comingSoon('Alerts & Incidents'),
            icon: BellRing,
        },
        {
            title: 'AI Pentest',
            href: comingSoon('AI Pentest'),
            icon: Sparkles,
        },
        {
            title: 'Attack Surface',
            href: comingSoon('Attack Surface'),
            icon: Target,
        },
    ];

    const codeAndPrNavItems: NavItem[] = [
        {
            title: 'Code Scans',
            href: `/${teamSlug}/${projectSlug}/code-scans`,
            icon: Code2,
        },
        {
            title: 'PR Reviews',
            href: `/${teamSlug}/${projectSlug}/pr-reviews`,
            icon: GitPullRequest,
        },
        {
            title: 'Supply Chain Scans',
            href: `/${teamSlug}/${projectSlug}/supply-chain`,
            icon: Boxes,
        },
        {
            title: 'Connected Repositories',
            href: `/${teamSlug}/${projectSlug}/repositories`,
            icon: GitBranch,
        },
    ];

    const complianceNavItems: NavItem[] = [
        {
            title: 'ISO 27001',
            href: comingSoon('ISO 27001'),
            icon: FileCheck,
        },
        {
            title: 'OWASP Top 10',
            href: comingSoon('OWASP Top 10'),
            icon: FileCheck,
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-sidebar-border bg-sidebar"
        >
            <SidebarHeader className="px-4 pt-4 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent"
                        >
                            <Link
                                href={dashboardUrl}
                                prefetch
                                className="flex items-center gap-3"
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-2 pt-4">
                <div className="space-y-4">
                    <NavMain
                        items={[
                            {
                                title: 'Dashboard',
                                href: dashboardUrl,
                                icon: LayoutGrid,
                            },
                            {
                                title: 'Issues',
                                href: withPeriod(
                                    `/${teamSlug}/${projectSlug}/issues`,
                                ),
                                icon: AlertCircle,
                            },
                        ]}
                        label="Overview"
                        defaultOpen
                    />

                    <NavMain items={platformNavItems} label="Platform" />

                    <NavMain items={codeAndPrNavItems} label="Code & PR" />

                    <NavMain items={complianceNavItems} label="Compliance" />

                    <NavMain items={workspaceNavItems} label="Workspace" />

                    {isInstanceOperator && (
                        <NavMain
                            items={[
                                {
                                    title: 'Instance Admin',
                                    href: '/admin',
                                    icon: KeyRound,
                                },
                            ]}
                            label="Super Admin"
                        />
                    )}
                </div>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-4">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
