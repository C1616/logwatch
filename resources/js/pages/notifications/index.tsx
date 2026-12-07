import { Head, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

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

type Preferences = {
    email_severity_threshold: string;
    email_scan_failures: boolean;
    email_scan_completion: boolean;
    email_assignments: boolean;
    email_expiring_exceptions: boolean;
    email_slow_performance: boolean;
};

const severityClass: Record<string, string> = {
    critical: 'bg-red-500/15 text-red-500',
    high: 'bg-orange-500/15 text-orange-500',
    medium: 'bg-yellow-500/15 text-yellow-500',
    low: 'bg-muted text-muted-foreground',
};

export default function NotificationsIndex({
    notifications,
    unreadCount,
    preferences: initialPreferences,
}: {
    notifications: NotificationRow[];
    unreadCount: number;
    preferences: Preferences;
}) {
    const [preferences, setPreferences] = useState(initialPreferences);

    const openNotification = (notification: NotificationRow) => {
        router.post(
            `/alerts/${notification.id}/read`,
            {},
            { preserveScroll: true },
        );

        if (notification.url) {
            router.visit(notification.url);
        }
    };

    const markAllRead = () => {
        router.post(
            '/alerts/read-all',
            {},
            { preserveScroll: true },
        );
    };

    const savePreferences = (next: Preferences) => {
        setPreferences(next);
        router.patch('/alerts/preferences', next, {
            preserveScroll: true,
            onSuccess: () => toast.success('Notification preferences saved'),
        });
    };

    return (
        <>
            <Head title="Notifications" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Notifications
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {unreadCount > 0
                                ? `${unreadCount} unread`
                                : "You're all caught up."}
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <Button
                            variant="outline"
                            className="gap-2"
                            onClick={markAllRead}
                        >
                            <CheckCheck className="size-4" />
                            Mark all as read
                        </Button>
                    )}
                </div>

                <Card className="border-border bg-card">
                    <CardContent className="space-y-4 p-6">
                        <h2 className="text-sm font-semibold text-foreground">
                            Email preferences
                        </h2>

                        <div className="grid max-w-xl gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <label className="text-xs text-muted-foreground">
                                    Email me about findings at this severity
                                    or above
                                </label>
                                <Select
                                    value={preferences.email_severity_threshold}
                                    onValueChange={(value) =>
                                        savePreferences({
                                            ...preferences,
                                            email_severity_threshold: value,
                                        })
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="critical">
                                            Critical only
                                        </SelectItem>
                                        <SelectItem value="high">
                                            High and above
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            Medium and above
                                        </SelectItem>
                                        <SelectItem value="low">
                                            Every severity
                                        </SelectItem>
                                        <SelectItem value="none">
                                            Never (in-app only)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {[
                                {
                                    key: 'email_scan_failures' as const,
                                    label: 'Failed scans',
                                },
                                {
                                    key: 'email_assignments' as const,
                                    label: 'Findings assigned to me',
                                },
                                {
                                    key: 'email_expiring_exceptions' as const,
                                    label: 'Accepted risks expiring soon',
                                },
                                {
                                    key: 'email_slow_performance' as const,
                                    label: 'Slow performance thresholds breached',
                                },
                                {
                                    key: 'email_scan_completion' as const,
                                    label: 'Every completed scan',
                                },
                            ].map((option) => (
                                <label
                                    key={option.key}
                                    className="flex cursor-pointer items-center gap-2"
                                >
                                    <Checkbox
                                        checked={preferences[option.key]}
                                        onCheckedChange={() =>
                                            savePreferences({
                                                ...preferences,
                                                [option.key]:
                                                    !preferences[option.key],
                                            })
                                        }
                                    />
                                    <span className="text-sm text-foreground">
                                        {option.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="overflow-hidden border-border bg-card shadow-2xl">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                            <Bell className="size-6" />
                            No notifications yet.
                        </div>
                    ) : (
                        <ul className="divide-y divide-border">
                            {notifications.map((notification) => (
                                <li key={notification.id}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            openNotification(notification)
                                        }
                                        className={`flex w-full flex-col items-start gap-1 px-6 py-4 text-left hover:bg-muted/50 ${
                                            notification.read
                                                ? ''
                                                : 'bg-muted/30'
                                        }`}
                                    >
                                        <div className="flex w-full flex-wrap items-center gap-2">
                                            {!notification.read && (
                                                <span className="size-1.5 shrink-0 rounded-full bg-red-500" />
                                            )}
                                            <span className="font-medium text-foreground">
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
                                        <p className="text-sm text-muted-foreground">
                                            {notification.body}
                                        </p>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(
                                                notification.created_at,
                                            ).toLocaleString()}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </>
    );
}
