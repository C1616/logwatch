import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Check,
    GitBranch,
    GitPullRequest,
    Plug,
    Sparkles,
    Target,
    UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export type SetupStep = {
    key: string;
    title: string;
    description: string;
    done: boolean;
    href: string;
    action: string;
};

export type SetupData = {
    steps: SetupStep[];
    completed: number;
    total: number;
};

const icons: Record<string, LucideIcon> = {
    repositories: GitBranch,
    pentest: Target,
    ai: Sparkles,
    context: BookOpen,
    pr_reviews: GitPullRequest,
    integrations: Plug,
    team: UserPlus,
};

export function SetupChecklist({ setup }: { setup?: SetupData }) {
    if (!setup || setup.completed >= setup.total) {
        return null;
    }

    const percent = Math.round((setup.completed / setup.total) * 100);

    return (
        <Card className="border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4">
                <h2 className="text-sm font-semibold text-foreground">
                    Get Set Up
                </h2>
                <span className="text-xs text-muted-foreground">
                    {setup.completed} of {setup.total} complete
                </span>
            </div>

            <div className="h-1 w-full bg-muted">
                <div
                    className="h-1 bg-foreground transition-all"
                    style={{ width: `${percent}%` }}
                />
            </div>

            <ul className="divide-y divide-border">
                {setup.steps.map((step) => {
                    const Icon = icons[step.key] ?? Target;

                    return (
                        <li
                            key={step.key}
                            className="flex items-center gap-4 px-6 py-4"
                        >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                                <Icon className="size-4 text-muted-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-foreground">
                                    {step.title}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {step.done ? 'Done' : step.description}
                                </p>
                            </div>
                            {step.done ? (
                                <div className="flex size-7 items-center justify-center rounded-full bg-foreground">
                                    <Check className="size-4 text-background" />
                                </div>
                            ) : (
                                <Button asChild size="sm">
                                    <Link href={step.href}>{step.action}</Link>
                                </Button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </Card>
    );
}
