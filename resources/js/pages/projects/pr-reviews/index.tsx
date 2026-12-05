import { Head, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
    ExternalLink,
    GitPullRequest,
} from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '@/components/pagination';
import { PatchButton } from '@/components/patch-button';
import { Badge } from '@/components/ui/badge';

type Finding = {
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    rule: string;
    file: string | null;
    line: number | null;
    introduced: boolean;
};

type Review = {
    id: number;
    repository_id: number | null;
    repository: string | null;
    provider: 'github' | 'gitlab' | null;
    auto_patch_enabled: boolean;
    block_merge_on_findings: boolean;
    check_conclusion: 'success' | 'neutral' | 'failure' | null;
    pr_number: number;
    title: string;
    author: string | null;
    html_url: string | null;
    status: 'queued' | 'running' | 'completed' | 'failed';
    risk_level: string | null;
    summary: string | null;
    comment_posted: boolean;
    error: string | null;
    created_at: string;
    findings: Finding[];
};

const severityClass: Record<string, string> = {
    critical: 'text-red-500',
    high: 'text-orange-500',
    medium: 'text-yellow-500',
    low: 'text-muted-foreground',
};

export default function PrReviewsIndex({
    reviews,
    enabledRepositories,
    webhookConfigured,
    webhookUrls,
}: {
    reviews: { data: Review[]; links: any; [key: string]: any };
    enabledRepositories: { github: number; gitlab: number };
    webhookConfigured: { github: boolean; gitlab: boolean };
    webhookUrls: { github: string; gitlab: string };
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;

    const [open, setOpen] = useState<number | null>(null);

    const suppressFinding = (repositoryId: number | null, finding: Finding) => {
        if (!repositoryId) {
            return;
        }

        const reason = prompt(
            `Suppress "${finding.title}"? This stops future scans and PR reviews from reporting this rule on this repository.\n\nReason (required):`,
        );

        if (!reason) {
            return;
        }

        router.post(
            `${base}/repositories/${repositoryId}/rule-exceptions`,
            { rule: finding.rule, reason },
            { preserveScroll: true },
        );
    };

    const githubNeedsSetup =
        !webhookConfigured.github || enabledRepositories.github === 0;
    const gitlabNeedsSetup =
        !webhookConfigured.gitlab || enabledRepositories.gitlab === 0;

    return (
        <>
            <Head title="PR Reviews" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        PR Reviews
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Every pull or merge request on your connected
                        repositories is checked for security problems in the
                        lines it adds, and the result is posted back as a
                        comment.
                    </p>
                </div>

                {githubNeedsSetup && (
                    <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
                        <p className="font-medium text-foreground">
                            To start receiving GitHub reviews
                        </p>
                        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                            {enabledRepositories.github === 0 && (
                                <li>
                                    Add a GitHub repository on the Repositories
                                    page and leave PR reviews switched On.
                                </li>
                            )}
                            {!webhookConfigured.github && (
                                <>
                                    <li>
                                        In your GitHub App turn on Webhook, set
                                        the URL to{' '}
                                        <code>{webhookUrls.github}</code>,
                                        choose a secret, and subscribe to Pull
                                        request events.
                                    </li>
                                    <li>
                                        Save the same secret in Instance Admin
                                        under GitHub App.
                                    </li>
                                </>
                            )}
                            <li>
                                Give the app Pull requests: Read &amp; write, so
                                it can post its comment (without it, reviews
                                still appear here).
                            </li>
                        </ul>
                    </div>
                )}

                {gitlabNeedsSetup && (
                    <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
                        <p className="font-medium text-foreground">
                            To start receiving GitLab reviews
                        </p>
                        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                            {enabledRepositories.gitlab === 0 && (
                                <li>
                                    Connect GitLab and add a project on the
                                    Repositories page, leaving PR reviews
                                    switched On.
                                </li>
                            )}
                            {!webhookConfigured.gitlab && (
                                <li>
                                    Save a Webhook Secret in Instance Admin
                                    under GitLab App — Logwatch then registers{' '}
                                    <code>{webhookUrls.gitlab}</code>{' '}
                                    automatically on each project you add.
                                </li>
                            )}
                            <li>
                                Give your GitLab token API access, so Logwatch can
                                post its review comment.
                            </li>
                        </ul>
                    </div>
                )}

                <div className="overflow-hidden rounded-lg border border-border">
                    {reviews.data.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                            <GitPullRequest className="size-6" />
                            No pull requests reviewed yet.
                        </div>
                    ) : (
                        <ul className="divide-y divide-border">
                            {reviews.data.map((review) => (
                                <li key={review.id}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpen(
                                                open === review.id
                                                    ? null
                                                    : review.id,
                                            )
                                        }
                                        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
                                    >
                                        {open === review.id ? (
                                            <ChevronDown className="size-4 text-muted-foreground" />
                                        ) : (
                                            <ChevronRight className="size-4 text-muted-foreground" />
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-foreground">
                                                {review.repository}{' '}
                                                {review.provider === 'gitlab'
                                                    ? '!'
                                                    : '#'}
                                                {review.pr_number} ·{' '}
                                                {review.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {review.author ?? 'unknown'} ·{' '}
                                                {new Date(
                                                    review.created_at,
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                        {review.status === 'completed' ? (
                                            <>
                                                <span
                                                    className={`text-xs font-semibold uppercase ${severityClass[review.risk_level ?? 'low']}`}
                                                >
                                                    {review.findings.length ===
                                                    0
                                                        ? 'clean'
                                                        : review.risk_level}
                                                </span>
                                                <Badge variant="outline">
                                                    {review.findings.length}{' '}
                                                    finding
                                                    {review.findings.length ===
                                                    1
                                                        ? ''
                                                        : 's'}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        review.comment_posted
                                                            ? 'secondary'
                                                            : 'outline'
                                                    }
                                                >
                                                    {review.comment_posted
                                                        ? 'Commented'
                                                        : 'Not commented'}
                                                </Badge>
                                                {review.check_conclusion && (
                                                    <Badge
                                                        variant={
                                                            review.check_conclusion ===
                                                            'failure'
                                                                ? 'destructive'
                                                                : review.check_conclusion ===
                                                                    'success'
                                                                  ? 'secondary'
                                                                  : 'outline'
                                                        }
                                                        title={
                                                            review.check_conclusion ===
                                                            'failure'
                                                                ? review.block_merge_on_findings
                                                                    ? 'This repository blocks merging on critical/high findings — the check failed.'
                                                                    : 'Critical/high findings were reported to the check, but this repository does not block merging.'
                                                                : 'GitHub Check Run status'
                                                        }
                                                    >
                                                        Check:{' '}
                                                        {
                                                            review.check_conclusion
                                                        }
                                                    </Badge>
                                                )}
                                            </>
                                        ) : (
                                            <Badge
                                                variant={
                                                    review.status === 'failed'
                                                        ? 'destructive'
                                                        : 'outline'
                                                }
                                            >
                                                {review.status}
                                            </Badge>
                                        )}
                                    </button>

                                    {open === review.id && (
                                        <div className="space-y-3 border-t border-border bg-muted/20 px-4 py-4">
                                            {review.error && (
                                                <p className="text-sm text-red-500">
                                                    {review.error}
                                                </p>
                                            )}
                                            {review.summary && (
                                                <p className="text-sm text-foreground">
                                                    {review.summary}
                                                </p>
                                            )}
                                            {review.findings.map(
                                                (finding, index) => (
                                                    <div
                                                        key={index}
                                                        className="space-y-1 rounded-md border border-border bg-background p-3"
                                                    >
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <span
                                                                className={`text-xs font-semibold uppercase ${severityClass[finding.severity]}`}
                                                            >
                                                                {
                                                                    finding.severity
                                                                }
                                                            </span>
                                                            <span className="font-medium text-foreground">
                                                                {finding.title}
                                                            </span>
                                                            {!finding.introduced && (
                                                                <Badge
                                                                    variant="outline"
                                                                    title="Existing code shown as context around the change, not something this PR added"
                                                                >
                                                                    Nearby
                                                                </Badge>
                                                            )}
                                                            {finding.file && (
                                                                <code className="text-xs text-muted-foreground">
                                                                    {
                                                                        finding.file
                                                                    }
                                                                    :
                                                                    {
                                                                        finding.line
                                                                    }
                                                                </code>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    suppressFinding(
                                                                        review.repository_id,
                                                                        finding,
                                                                    )
                                                                }
                                                                className="ml-auto text-xs text-muted-foreground hover:text-foreground"
                                                                title="Suppress this rule on this repository"
                                                            >
                                                                Suppress
                                                            </button>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            {finding.detail}
                                                        </p>
                                                        {finding.evidence && (
                                                            <pre className="overflow-x-auto rounded bg-muted p-2 text-xs">
                                                                {
                                                                    finding.evidence
                                                                }
                                                            </pre>
                                                        )}
                                                        <p className="text-xs text-foreground">
                                                            Fix:{' '}
                                                            {
                                                                finding.remediation
                                                            }
                                                        </p>
                                                        {review.repository_id && (
                                                            <PatchButton
                                                                base={base}
                                                                repositoryId={
                                                                    review.repository_id
                                                                }
                                                                finding={
                                                                    finding
                                                                }
                                                                autoPatchEnabled={
                                                                    review.auto_patch_enabled
                                                                }
                                                            />
                                                        )}
                                                    </div>
                                                ),
                                            )}
                                            {review.html_url && (
                                                <a
                                                    href={review.html_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                                                >
                                                    Open pull request
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <Pagination links={reviews.links} meta={reviews} />
            </div>
        </>
    );
}
