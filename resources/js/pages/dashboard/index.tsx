import { Head, usePage } from '@inertiajs/react';
import { AlertTriangle, GitBranch, GitPullRequest, ShieldCheck } from 'lucide-react';
import { SecurityMetrics } from '@/components/security-metrics';
import type { SecurityMetricsData } from '@/components/security-metrics';
import { SetupChecklist } from '@/components/setup-checklist';
import type { SetupData } from '@/components/setup-checklist';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

type SeverityCounts = {
    critical: number;
    high: number;
    medium: number;
    low: number;
};

type Finding = {
    source: string;
    repository: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    occurred_at: string | null;
};

const severityClass: Record<string, string> = {
    critical: 'text-red-500',
    high: 'text-orange-500',
    medium: 'text-yellow-500',
    low: 'text-muted-foreground',
};

export default function Dashboard({
    security,
    repositories_count,
    scans_run,
    prs_reviewed,
    open_findings,
    severity_counts,
    recent_findings,
    setup,
}: {
    security?: SecurityMetricsData;
    repositories_count: number;
    scans_run: number;
    prs_reviewed: number;
    open_findings: number;
    severity_counts: SeverityCounts;
    recent_findings: Finding[];
    setup?: SetupData;
}) {
    const { props }: any = usePage();
    const currentProject = props.currentProject || props.current_project;

    const tiles = [
        { label: 'Connected Repositories', value: repositories_count, icon: GitBranch },
        { label: 'Scans Run', value: scans_run, icon: ShieldCheck },
        { label: 'Open Findings', value: open_findings, icon: AlertTriangle },
        { label: 'PRs Reviewed', value: prs_reviewed, icon: GitPullRequest },
    ];

    return (
        <>
            <Head title={`Dashboard - ${currentProject?.name ?? ''}`} />

            <div className="animate-in space-y-8 duration-700 fade-in">
                <SecurityMetrics security={security} />

                <SetupChecklist setup={setup} />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {tiles.map((tile) => (
                        <Card key={tile.label} className="border-border bg-card shadow-2xl">
                            <CardContent className="flex items-center gap-4 p-6">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                                    <tile.icon className="size-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {tile.value}
                                    </p>
                                    <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                                        {tile.label}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card className="border-border bg-card shadow-2xl">
                    <div className="px-6 py-4">
                        <h2 className="text-sm font-semibold text-foreground">
                            Findings by Severity
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 gap-6 px-6 pb-6 sm:grid-cols-4">
                        {(
                            [
                                ['critical', severity_counts.critical],
                                ['high', severity_counts.high],
                                ['medium', severity_counts.medium],
                                ['low', severity_counts.low],
                            ] as const
                        ).map(([severity, count]) => (
                            <div key={severity}>
                                <p className={`text-2xl font-bold ${severityClass[severity]}`}>
                                    {count}
                                </p>
                                <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                                    {severity}
                                </p>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="overflow-hidden border-border bg-card shadow-2xl">
                    <div className="px-6 py-4">
                        <h2 className="text-sm font-semibold text-foreground">
                            Recent Findings
                        </h2>
                    </div>
                    {recent_findings.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                            <ShieldCheck className="size-6" />
                            No findings yet. Connect a repository and run a
                            scan to see results here.
                        </div>
                    ) : (
                        <ul className="divide-y divide-border">
                            {recent_findings.map((finding, index) => (
                                <li
                                    key={index}
                                    className="space-y-1 px-6 py-4"
                                >
                                    <div className="flex items-center gap-2 text-sm">
                                        <span
                                            className={`text-xs font-semibold uppercase ${severityClass[finding.severity]}`}
                                        >
                                            {finding.severity}
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {finding.title}
                                        </span>
                                        <Badge variant="outline">
                                            {finding.source}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {finding.repository}
                                        {finding.detail ? ` · ${finding.detail}` : ''}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </>
    );
}
