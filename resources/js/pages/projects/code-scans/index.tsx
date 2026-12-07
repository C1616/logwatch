import { Head, router, usePage } from '@inertiajs/react';
import { AlertTriangle, ChevronDown, ChevronRight, Code2, FileCode, History, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Overview = {
    total_findings: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    repositories_scanned: number;
    repositories_connected: number;
    last_scan_at: string | null;
};

type FindingStatus = 'open' | 'confirmed' | 'fixed' | 'accepted' | 'false_positive' | 'reopened';

type Finding = {
    // Present on a live finding from the central findings table (the Findings tab); absent on a
    // Scan History row's own historical snapshot, which has no independent identity to manage.
    id?: number;
    repository: string;
    repository_id: number;
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    rule: string;
    category?: string;
    confidence?: 'high' | 'medium' | 'low';
    cvss_score?: number | null;
    cvss_vector?: string | null;
    priority?: 'urgent' | 'high' | 'medium' | 'low';
    file: string | null;
    line: number | null;
    status?: FindingStatus;
    assigned_to?: number | null;
    assignee?: { id: number; name: string } | null;
    resolution_reason?: string | null;
    accepted_until?: string | null;
    occurrences_count?: number;
    first_seen_at?: string;
    last_seen_at?: string;
    scanned_at?: string;
};

type TeamMember = {
    id: number;
    name: string;
    email: string;
};

const statusLabel: Record<FindingStatus, string> = {
    open: 'Open',
    confirmed: 'Confirmed',
    fixed: 'Fixed',
    accepted: 'Accepted risk',
    false_positive: 'False positive',
    reopened: 'Reopened',
};

const statusVariant: Record<FindingStatus, 'outline' | 'secondary' | 'destructive'> = {
    open: 'destructive',
    confirmed: 'destructive',
    reopened: 'destructive',
    fixed: 'secondary',
    accepted: 'secondary',
    false_positive: 'outline',
};

const categoryLabel: Record<string, string> = {
    secrets: 'Secrets',
    injection: 'Injection',
    authentication: 'Authentication',
    authorization: 'Authorization',
    xss: 'XSS',
    ssrf: 'SSRF',
    cryptography: 'Cryptography',
    file_security: 'File security',
    deserialization: 'Deserialization',
    misconfiguration: 'Misconfiguration',
    dependency: 'Dependency',
    container: 'Container',
};

const priorityClass: Record<string, string> = {
    urgent: 'bg-red-500/15 text-red-500',
    high: 'bg-orange-500/15 text-orange-500',
    medium: 'bg-yellow-500/15 text-yellow-500',
    low: 'bg-muted text-muted-foreground',
};

type ScanRun = {
    id: number;
    repository: string | null;
    repository_id: number;
    status: 'queued' | 'running' | 'completed' | 'failed';
    critical: number;
    high: number;
    medium: number;
    low: number;
    files_scanned_count: number;
    error: string | null;
    created_at: string;
    findings: Finding[];
};

function FindingRow({ finding, base, teamMembers }: { finding: Finding; base: string; teamMembers: TeamMember[] }) {
    const suppress = () => {
        const reason = prompt(
            `Suppress "${finding.title}" on ${finding.repository}? This stops future scans and PR reviews from reporting this rule on this repository.\n\nReason (required):`,
        );

        if (!reason) {
            return;
        }

        router.post(
            `${base}/repositories/${finding.repository_id}/rule-exceptions`,
            { rule: finding.rule, reason },
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Rule suppressed for this repository'),
            },
        );
    };

    const setStatus = (status: FindingStatus) => {
        const body: Record<string, string | number | boolean | null> = { status };

        if (status === 'accepted') {
            const reason = prompt('Why is this risk being accepted? (required)');
            if (!reason) {
                return;
            }
            const days = Number(prompt('Review again after how many days?', '90') || '90');
            body.resolution_reason = reason;
            body.accepted_until_days = Number.isFinite(days) && days > 0 ? days : 90;
        } else if (status === 'false_positive') {
            const reason = prompt('Why is this not a genuine vulnerability? (required)');
            if (!reason) {
                return;
            }
            body.resolution_reason = reason;
        } else {
            body.accepted_until_days = null;
        }

        router.patch(`${base}/findings/${finding.id}`, body, { preserveScroll: true });
    };

    const assign = (value: string) => {
        router.patch(
            `${base}/findings/${finding.id}`,
            { assigned_to: value === 'unassigned' ? null : Number(value) },
            { preserveScroll: true },
        );
    };

    const addComment = () => {
        const comment = prompt('Add a comment to this finding:');
        if (!comment) {
            return;
        }

        router.post(
            `${base}/findings/${finding.id}/comments`,
            { comment },
            { preserveScroll: true, onSuccess: () => toast.success('Comment added') },
        );
    };

    return (
        <li className="space-y-1 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`text-xs font-semibold uppercase ${severityClass[finding.severity]}`}>
                    {finding.severity}
                </span>
                <span className="font-medium text-foreground">{finding.title}</span>
                <Badge variant="outline">{finding.repository}</Badge>
                {finding.status && <Badge variant={statusVariant[finding.status]}>{statusLabel[finding.status]}</Badge>}
                {finding.priority && (
                    <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${priorityClass[finding.priority]}`}
                        title="Logwatch's own priority heuristic (severity + confidence + production exposure) — not a CVSS score"
                    >
                        {finding.priority}
                    </span>
                )}
                {finding.category && (
                    <Badge variant="outline">{categoryLabel[finding.category] ?? finding.category}</Badge>
                )}
                {finding.confidence && (
                    <span
                        className="text-[11px] text-muted-foreground"
                        title="How reliable this specific detection is, independent of severity"
                    >
                        {finding.confidence} confidence
                    </span>
                )}
                {typeof finding.cvss_score === 'number' && (
                    <span className="text-[11px] text-muted-foreground" title={finding.cvss_vector ?? ''}>
                        CVSS {finding.cvss_score.toFixed(1)}
                    </span>
                )}
                {finding.file && (
                    <code className="text-xs text-muted-foreground">
                        {finding.file}
                        {finding.line ? `:${finding.line}` : ''}
                    </code>
                )}
                <button
                    type="button"
                    onClick={suppress}
                    className="ml-auto text-xs text-muted-foreground hover:text-foreground"
                    title="Suppress this rule on this repository"
                >
                    Suppress
                </button>
            </div>
            <p className="text-xs text-muted-foreground">{finding.detail}</p>
            {finding.evidence && <pre className="overflow-x-auto rounded bg-muted p-2 text-xs">{finding.evidence}</pre>}
            {finding.remediation && <p className="text-xs text-foreground">Fix: {finding.remediation}</p>}
            {finding.resolution_reason && (
                <p className="text-xs text-muted-foreground italic">
                    {finding.status === 'accepted' ? 'Accepted' : 'Dismissed'}: {finding.resolution_reason}
                    {finding.accepted_until && ` — review by ${new Date(finding.accepted_until).toLocaleDateString()}`}
                </p>
            )}

            {finding.id && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Select
                        value={finding.status ?? 'open'}
                        onValueChange={(value) => setStatus(value as FindingStatus)}
                    >
                        <SelectTrigger className="h-7 w-40 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {(Object.keys(statusLabel) as FindingStatus[]).map((status) => (
                                <SelectItem key={status} value={status}>
                                    {statusLabel[status]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={finding.assigned_to ? String(finding.assigned_to) : 'unassigned'}
                        onValueChange={assign}
                    >
                        <SelectTrigger className="h-7 w-40 text-xs">
                            <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="unassigned">Unassigned</SelectItem>
                            {teamMembers.map((member) => (
                                <SelectItem key={member.id} value={String(member.id)}>
                                    {member.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <button
                        type="button"
                        onClick={addComment}
                        className="text-xs text-muted-foreground hover:text-foreground"
                    >
                        Comment
                    </button>

                    {typeof finding.occurrences_count === 'number' && (
                        <span className="ml-auto text-[11px] text-muted-foreground">
                            Seen {finding.occurrences_count}x
                            {finding.first_seen_at &&
                                ` · since ${new Date(finding.first_seen_at).toLocaleDateString()}`}
                        </span>
                    )}
                </div>
            )}
        </li>
    );
}

type Repository = {
    id: number;
    full_name: string;
};

const severityClass: Record<string, string> = {
    critical: 'text-red-500',
    high: 'text-orange-500',
    medium: 'text-yellow-500',
    low: 'text-muted-foreground',
};

const severityOrder = ['critical', 'high', 'medium', 'low'];

export default function CodeScansIndex({
    overview,
    findings,
    scans,
    repositories,
    team_members: teamMembers,
}: {
    overview: Overview;
    findings: Finding[];
    scans: ScanRun[];
    repositories: Repository[];
    team_members: TeamMember[];
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;

    // Lets the Connected Repositories page link straight into a filtered view (e.g. clicking
    // "Secrets (4)" on a repo row) instead of just showing problems with no route into triage.
    const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

    const [repositoryFilter, setRepositoryFilter] = useState<string>(initialParams?.get('repository') ?? 'all');
    const [severityFilter, setSeverityFilter] = useState<string>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>(initialParams?.get('category') ?? 'all');
    const [expandedScan, setExpandedScan] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState('findings');

    const drillIntoSeverity = (severity: string) => {
        setSeverityFilter(severity);
        setActiveTab('findings');
    };

    const categories = useMemo(
        () =>
            Array.from(
                new Set(
                    findings
                        .map((finding) => finding.category)
                        .filter((category): category is string => Boolean(category)),
                ),
            ),
        [findings],
    );

    const filteredFindings = useMemo(() => {
        return findings
            .filter((finding) => repositoryFilter === 'all' || String(finding.repository_id) === repositoryFilter)
            .filter((finding) => severityFilter === 'all' || finding.severity === severityFilter)
            .filter((finding) => categoryFilter === 'all' || finding.category === categoryFilter)
            .sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity));
    }, [findings, repositoryFilter, severityFilter, categoryFilter]);

    const filteredScans = useMemo(() => {
        return scans.filter((scan) => repositoryFilter === 'all' || String(scan.repository_id) === repositoryFilter);
    }, [scans, repositoryFilter]);

    const rescan = (repositoryId: number) => {
        router.post(
            `${base}/repositories/${repositoryId}/scan`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Code scan started'),
            },
        );
    };

    const tiles = [
        {
            label: 'Total Findings',
            value: overview.total_findings,
            icon: AlertTriangle,
            onClick: () => drillIntoSeverity('all'),
        },
        {
            label: 'Repositories Scanned',
            value: `${overview.repositories_scanned}/${overview.repositories_connected}`,
            icon: FileCode,
            onClick: () => router.visit(`${base}/repositories`),
        },
        {
            label: 'Critical',
            value: overview.critical,
            icon: ShieldCheck,
            onClick: () => drillIntoSeverity('critical'),
        },
        { label: 'High', value: overview.high, icon: ShieldCheck, onClick: () => drillIntoSeverity('high') },
    ];

    return (
        <>
            <Head title="Code Scans" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Code Scans
                        <span className="ml-2 text-base font-normal text-muted-foreground">
                            SAST – Static Application Security Testing
                        </span>
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Static analysis across every connected repository — native rules, Semgrep, Gitleaks and CodeQL
                        together, covering SQL injection, insecure coding practices, exposed secrets and more.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {tiles.map((tile) => (
                        <Card
                            key={tile.label}
                            className="cursor-pointer border-border bg-card shadow-2xl transition-colors hover:bg-muted/40"
                            onClick={tile.onClick}
                        >
                            <CardContent className="flex items-center gap-4 p-6">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                                    <tile.icon className="size-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{tile.value}</p>
                                    <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                                        {tile.label}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card className="border-border bg-card shadow-2xl">
                    <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
                        {(
                            [
                                ['critical', overview.critical],
                                ['high', overview.high],
                                ['medium', overview.medium],
                                ['low', overview.low],
                            ] as const
                        ).map(([severity, count]) => (
                            <button
                                type="button"
                                key={severity}
                                onClick={() => drillIntoSeverity(severity)}
                                className="rounded-lg text-left transition-opacity hover:opacity-80"
                            >
                                <p className={`text-2xl font-bold ${severityClass[severity]}`}>{count}</p>
                                <p className="text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                                    {severity}
                                </p>
                            </button>
                        ))}
                    </div>
                </Card>

                <div className="flex flex-wrap items-center gap-3">
                    <Select value={repositoryFilter} onValueChange={setRepositoryFilter}>
                        <SelectTrigger className="w-56">
                            <SelectValue placeholder="All repositories" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All repositories</SelectItem>
                            {repositories.map((repository) => (
                                <SelectItem key={repository.id} value={String(repository.id)}>
                                    {repository.full_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={severityFilter} onValueChange={setSeverityFilter}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="All severities" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All severities</SelectItem>
                            {severityOrder.map((severity) => (
                                <SelectItem key={severity} value={severity}>
                                    {severity}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="All categories" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All categories</SelectItem>
                            {categories.map((category) => (
                                <SelectItem key={category} value={category}>
                                    {categoryLabel[category] ?? category}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList>
                        <TabsTrigger value="findings">
                            <Code2 className="mr-1.5 size-3.5" />
                            Findings
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            <History className="mr-1.5 size-3.5" />
                            Scan History
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="findings">
                        <Card className="overflow-hidden border-border bg-card shadow-2xl">
                            {filteredFindings.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                                    <ShieldCheck className="size-6" />
                                    No findings match these filters.
                                </div>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {filteredFindings.map((finding, index) => (
                                        <FindingRow
                                            key={index}
                                            finding={finding}
                                            base={base}
                                            teamMembers={teamMembers}
                                        />
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent value="history">
                        <Card className="overflow-hidden border-border bg-card shadow-2xl">
                            {filteredScans.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                                    <History className="size-6" />
                                    No scans have run yet.
                                </div>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {filteredScans.map((scan) => {
                                        const isOpen = expandedScan === scan.id;
                                        const hasFindings = scan.findings.length > 0;

                                        return (
                                            <li key={scan.id}>
                                                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                                                    <button
                                                        type="button"
                                                        disabled={!hasFindings}
                                                        onClick={() => setExpandedScan(isOpen ? null : scan.id)}
                                                        className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-default"
                                                    >
                                                        {hasFindings ? (
                                                            isOpen ? (
                                                                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                                                            ) : (
                                                                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                                            )
                                                        ) : (
                                                            <span className="size-4 shrink-0" />
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-foreground">
                                                                {scan.repository}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {new Date(scan.created_at).toLocaleString()} ·{' '}
                                                                {scan.files_scanned_count} files scanned
                                                            </p>
                                                            {scan.error && (
                                                                <p className="text-xs text-red-500">{scan.error}</p>
                                                            )}
                                                        </div>
                                                    </button>
                                                    <div className="flex items-center gap-2">
                                                        {scan.status === 'completed' ? (
                                                            <>
                                                                <span
                                                                    className={`text-xs font-semibold uppercase ${severityClass.critical}`}
                                                                >
                                                                    {scan.critical}C
                                                                </span>
                                                                <span
                                                                    className={`text-xs font-semibold uppercase ${severityClass.high}`}
                                                                >
                                                                    {scan.high}H
                                                                </span>
                                                                <span
                                                                    className={`text-xs font-semibold uppercase ${severityClass.medium}`}
                                                                >
                                                                    {scan.medium}M
                                                                </span>
                                                                <span
                                                                    className={`text-xs font-semibold uppercase ${severityClass.low}`}
                                                                >
                                                                    {scan.low}L
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <Badge
                                                                variant={
                                                                    scan.status === 'failed' ? 'destructive' : 'outline'
                                                                }
                                                            >
                                                                {scan.status}
                                                            </Badge>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => rescan(scan.repository_id)}
                                                        >
                                                            Re-scan
                                                        </Button>
                                                    </div>
                                                </div>
                                                {isOpen && hasFindings && (
                                                    <ul className="divide-y divide-border border-t border-border bg-muted/20">
                                                        {scan.findings.map((finding, index) => (
                                                            <FindingRow
                                                                key={index}
                                                                finding={finding}
                                                                base={base}
                                                                teamMembers={teamMembers}
                                                            />
                                                        ))}
                                                    </ul>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
