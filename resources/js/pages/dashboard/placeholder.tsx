import { Head, usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';

/**
 * Module 1 placeholder: the real monitoring dashboard (with its own
 * `dashboard/index` page) is built once projects and ingested records exist.
 * This just proves login, team switching, and the Inertia shared props work.
 */
export default function DashboardPlaceholder() {
    const { props } = usePage<SharedData>();

    return (
        <>
            <Head title="Dashboard" />
            <div className="p-8">
                <h1 className="text-2xl font-semibold text-foreground">
                    Welcome, {props.auth.user?.name}
                </h1>
                <p className="mt-2 text-muted-foreground">
                    Current team: {props.currentTeam?.name ?? 'none'}
                </p>
            </div>
        </>
    );
}
