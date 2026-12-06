import { router, usePage } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import type { SharedData } from '@/types';

type NotificationRow = {
    id: number;
    kind: string;
    title: string;
    body: string;
    url: string | null;
    severity: string | null;
    read: boolean;
    created_at: string;
    team_slug: string | null;
    project_slug: string | null;
};

const severityClass: Record<string, string> = {
    critical: 'bg-red-500/15 text-red-500',
    high: 'bg-orange-500/15 text-orange-500',
    medium: 'bg-yellow-500/15 text-yellow-500',
    low: 'bg-muted text-muted-foreground',
};

/// Fetched fresh (not from a shared prop) each time the dropdown opens, so it never shows a stale
/// list for however long the tab has been sitting on an unrelated page.
export function NotificationBell() {
    const { props } = usePage<SharedData>();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [notifications, setNotifications] = useState<NotificationRow[]>([]);
    const unreadCount = props.unreadNotificationsCount ?? 0;

    const load = () => {
        setLoading(true);
        setLoadError(false);

        fetch('/alerts/recent', {
            headers: { Accept: 'application/json' },
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }
                return res.json();
            })
            .then((json) => setNotifications(json.notifications ?? []))
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    };

    const onOpenChange = (next: boolean) => {
        setOpen(next);
        if (next) {
            load();
        }
    };

    const openNotification = (notification: NotificationRow) => {
        router.post(
            `/alerts/${notification.id}/read`,
            {},
            { preserveScroll: true, preserveState: true },
        );

        setOpen(false);

        if (notification.url) {
            router.visit(notification.url);
        }
    };

    const markAllRead = () => {
        router.post(
            '/alerts/read-all',
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    setNotifications((prev) =>
                        prev.map((n) => ({ ...n, read: true })),
                    ),
            },
        );
    };

    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-9 w-9"
                >
                    <Bell className="size-5 opacity-80" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="w-96 border-border bg-background p-0 text-foreground"
            >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <span className="text-sm font-semibold">
                        Notifications
                    </span>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={markAllRead}
                        >
                            <CheckCheck className="size-3.5" />
                            Mark all read
                        </Button>
                    )}
                </div>

                <div className="max-h-96 overflow-y-auto">
                    {loading ? (
                        <p className="p-6 text-center text-sm text-muted-foreground">
                            Loading…
                        </p>
                    ) : loadError ? (
                        <p className="p-6 text-center text-sm text-red-500">
                            Couldn't load notifications — if you have an
                            ad-blocker or privacy extension enabled, try
                            allowlisting this site.
                        </p>
                    ) : notifications.length === 0 ? (
                        <p className="p-6 text-center text-sm text-muted-foreground">
                            Nothing yet — you're all caught up.
                        </p>
                    ) : (
                        <ul className="divide-y divide-border">
                            {notifications.map((notification) => (
                                <li key={notification.id}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            openNotification(notification)
                                        }
                                        className={`flex w-full flex-col items-start gap-1 px-4 py-3 text-left hover:bg-muted/50 ${
                                            notification.read
                                                ? ''
                                                : 'bg-muted/30'
                                        }`}
                                    >
                                        <div className="flex w-full items-center gap-2">
                                            {!notification.read && (
                                                <span className="size-1.5 shrink-0 rounded-full bg-red-500" />
                                            )}
                                            <span className="flex-1 truncate text-sm font-medium text-foreground">
                                                {notification.title}
                                            </span>
                                            {notification.severity && (
                                                <Badge
                                                    className={
                                                        severityClass[
                                                            notification
                                                                .severity
                                                        ] ??
                                                        'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {notification.severity}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="line-clamp-2 text-xs text-muted-foreground">
                                            {notification.body}
                                        </p>
                                        <span className="text-[11px] text-muted-foreground">
                                            {new Date(
                                                notification.created_at,
                                            ).toLocaleString()}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="border-t border-border px-4 py-2">
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false);
                            router.visit('/alerts');
                        }}
                        className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                    >
                        View all notifications
                    </button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
