import { Head, router, usePage } from '@inertiajs/react';
import {
    Infinity as InfinityIcon,
    Search,
    Github,
    Gitlab,
    Loader2,
    Sparkles,
    ShieldCheck,
    Zap,
    Wand2,
    Target,
    Calendar,
    Boxes,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type Step = 'plan' | 'connect' | 'trial';

export default function OnboardingIndex() {
    const { props }: any = usePage();
    const githubAppConfigured = props.githubAppConfigured as boolean;

    const [step, setStep] = useState<Step>('plan');
    const [savingPlan, setSavingPlan] = useState(false);
    const [completing, setCompleting] = useState(false);

    const choosePlan = (plan: 'platform' | 'one_time') => {
        setSavingPlan(true);
        router.post(
            '/onboarding/plan',
            { plan },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSavingPlan(false);
                    setStep('connect');
                },
            },
        );
    };

    const finishOnboarding = () => {
        setCompleting(true);
        router.post('/onboarding/complete');
    };

    return (
        <div className="flex min-h-svh w-full flex-col items-center justify-center bg-background px-4 py-12 font-sans text-foreground">
            <Head title="Get Started" />

            {step === 'plan' && (
                <div className="w-full max-w-3xl space-y-10 text-center">
                    <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                            Welcome to Logwatch
                        </p>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                            Get Started With Logwatch
                        </h1>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Card className="border-border bg-card text-left shadow-sm">
                            <CardContent className="space-y-5 p-6">
                                <div className="flex items-center gap-2">
                                    <InfinityIcon className="size-4 text-primary" />
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Platform
                                    </h2>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Continuous security built into your
                                    workflow.
                                </p>
                                <ul className="space-y-2.5 text-xs text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="size-3.5 text-muted-foreground" />
                                        Native WAF &amp; firewall
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Search className="size-3.5 text-muted-foreground" />
                                        AI &amp; manual pentesting
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Calendar className="size-3.5 text-muted-foreground" />
                                        Scheduled pentesting
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Target className="size-3.5 text-muted-foreground" />
                                        Attack surface monitoring
                                    </li>
                                </ul>
                                <Button
                                    className="w-full gap-2"
                                    disabled={savingPlan}
                                    onClick={() => choosePlan('platform')}
                                >
                                    {savingPlan && (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    )}
                                    Start Free
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-card text-left shadow-sm">
                            <CardContent className="space-y-5 p-6">
                                <div className="flex items-center gap-2">
                                    <Search className="size-4 text-primary" />
                                    <h2 className="text-lg font-semibold text-foreground">
                                        One-time Pentest
                                    </h2>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    A self-serve pentest of your app or API.
                                </p>
                                <ul className="space-y-2.5 text-xs text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <ShieldCheck className="size-3.5 text-muted-foreground" />
                                        Manual &amp; AI-assisted scans
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Wand2 className="size-3.5 text-muted-foreground" />
                                        Validated findings with evidence
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Zap className="size-3.5 text-muted-foreground" />
                                        CVE &amp; CVSS scoring
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Boxes className="size-3.5 text-muted-foreground" />
                                        Run scans on demand
                                    </li>
                                </ul>
                                <Button
                                    variant="outline"
                                    className="w-full gap-2"
                                    disabled={savingPlan}
                                    onClick={() => choosePlan('one_time')}
                                >
                                    {savingPlan && (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    )}
                                    Start a Pentest
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {step === 'connect' && (
                <div className="w-full max-w-md space-y-8 text-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Connect your repositories
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Connect your code provider to run security tests
                            on your repositories.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                            <div className="flex items-center gap-2">
                                <Github className="size-4 text-foreground" />
                                <span className="text-sm font-medium text-foreground">
                                    GitHub
                                </span>
                            </div>
                            {githubAppConfigured ? (
                                <Button
                                    size="sm"
                                    onClick={() =>
                                        (window.location.href =
                                            '/onboarding/github/connect')
                                    }
                                >
                                    Connect
                                </Button>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled
                                    title="Coming soon — GitHub App not configured yet"
                                >
                                    Coming soon
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                            <div className="flex items-center gap-2">
                                <Gitlab className="size-4 text-foreground" />
                                <span className="text-sm font-medium text-foreground">
                                    GitLab
                                </span>
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled
                                title="Coming soon"
                            >
                                Coming soon
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Button
                            className="w-full"
                            onClick={() => setStep('trial')}
                        >
                            Continue
                        </Button>
                        <button
                            type="button"
                            onClick={() => setStep('trial')}
                            className="text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            Connect later
                        </button>
                    </div>
                </div>
            )}

            {step === 'trial' && (
                <div className="w-full max-w-md space-y-8 text-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Start your free trial
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Get full access to every platform feature with a
                            7-day free trial.
                        </p>
                    </div>

                    <Card className="border-border bg-card text-left shadow-sm">
                        <CardContent className="space-y-3 p-6">
                            {[
                                { icon: Search, label: 'AI & manual pentesting' },
                                { icon: ShieldCheck, label: 'Native WAF & firewall' },
                                { icon: Wand2, label: 'CVE & CVSS scoring' },
                                { icon: Target, label: 'Attack surface monitoring' },
                                { icon: Calendar, label: 'Scheduled pentesting' },
                                { icon: Sparkles, label: 'AI-assisted remediation' },
                            ].map(({ icon: Icon, label }) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-2.5 text-sm text-foreground"
                                >
                                    <Icon className="size-4 text-muted-foreground" />
                                    {label}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Button
                        className="w-full gap-2"
                        disabled={completing}
                        onClick={finishOnboarding}
                    >
                        {completing && (
                            <Loader2 className="size-3.5 animate-spin" />
                        )}
                        Start Free Trial
                    </Button>
                </div>
            )}
        </div>
    );
}
