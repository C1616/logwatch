import { Head, router } from '@inertiajs/react';
import { Infinity as InfinityIcon, Search, Loader2 } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type Plan = {
    key: 'platform' | 'one_time';
    name: string;
    price: number;
    currency: string;
    interval: string | null;
};

type Subscription = {
    plan_key: string | null;
    status: string;
    current_period_end: string | null;
    pentest_credits: number;
} | null;

type Payment = {
    id: number;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
};

export default function Billing({
    plans,
    subscription,
    payments,
}: {
    plans: Plan[];
    subscription: Subscription;
    payments: Payment[];
}) {
    const [checkingOut, setCheckingOut] = useState<string | null>(null);

    const checkout = (planKey: string) => {
        setCheckingOut(planKey);
        router.post(
            '/settings/billing/checkout',
            { plan: planKey },
            { onFinish: () => setCheckingOut(null) },
        );
    };

    const isActivePlatform =
        subscription?.plan_key === 'platform' &&
        subscription.status === 'active';

    return (
        <>
            <Head title="Billing" />

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Billing"
                    description="Manage your Logwatch plan and payment history."
                />

                <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium">
                                {isActivePlatform
                                    ? 'Platform (active)'
                                    : 'No active subscription'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {subscription?.pentest_credits
                                    ? `${subscription.pentest_credits} one-time pentest credit(s) available`
                                    : 'No pentest credits available'}
                            </p>
                        </div>
                        {isActivePlatform && (
                            <Badge variant="secondary">Active</Badge>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {plans.map((plan) => (
                        <Card key={plan.key}>
                            <CardContent className="space-y-4 p-6">
                                <div className="flex items-center gap-2">
                                    {plan.key === 'platform' ? (
                                        <InfinityIcon className="size-4 text-primary" />
                                    ) : (
                                        <Search className="size-4 text-primary" />
                                    )}
                                    <h3 className="text-base font-semibold">
                                        {plan.name}
                                    </h3>
                                </div>
                                <p className="text-2xl font-bold">
                                    {plan.currency} {plan.price.toFixed(2)}
                                    {plan.interval && (
                                        <span className="text-sm font-normal text-muted-foreground">
                                            /{plan.interval}
                                        </span>
                                    )}
                                </p>
                                <Button
                                    className="w-full gap-2"
                                    variant={
                                        plan.key === 'platform'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    disabled={checkingOut === plan.key}
                                    onClick={() => checkout(plan.key)}
                                >
                                    {checkingOut === plan.key && (
                                        <Loader2 className="size-4 animate-spin" />
                                    )}
                                    {plan.key === 'platform'
                                        ? isActivePlatform
                                            ? 'Renew'
                                            : 'Subscribe'
                                        : 'Buy a Pentest'}
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {payments.length > 0 && (
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium">Payment history</h3>
                        <ul className="divide-y divide-border rounded-lg border border-border">
                            {payments.map((payment) => (
                                <li
                                    key={payment.id}
                                    className="flex items-center justify-between px-4 py-2 text-sm"
                                >
                                    <span>
                                        {payment.currency}{' '}
                                        {payment.amount.toFixed(2)}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {new Date(
                                            payment.created_at,
                                        ).toLocaleDateString()}
                                    </span>
                                    <Badge
                                        variant={
                                            payment.status === 'successful'
                                                ? 'secondary'
                                                : payment.status === 'failed'
                                                  ? 'destructive'
                                                  : 'outline'
                                        }
                                    >
                                        {payment.status}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </>
    );
}
