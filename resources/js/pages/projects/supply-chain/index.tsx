import { Head, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Boxes, ChevronDown, ChevronRight, History, Package, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Overview = {
    total_vulnerabilities: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    vulnerable_packages_count: number;
    packages_count: number;
    repositories_scanned: number;
    repositories_connected: number;
    last_scan_at: string | null;
    license_risk_count: number;
};

type FindingStatus = 'open' | 'confirmed' | 'fixed' | 'accepted' | 'false_positive' | 'reopened';

type Vulnerability = {
    // Present on a live finding from the central findings table (the Vulnerabilities tab);
    // absent on a Scan History row's own historical snapshot.
    id?: number;
    repository: string;
    repository_id: number;
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    rule: string;
    file: string | null;
    cvss_score?: number | null;
    cvss_vector?: string | null;
    priority?: 'urgent' | 'high' | 'medium' | 'low';
    is_direct?: boolean;
    depended_on_by?: string[];
    status?: FindingStatus;
    assigned_to?: number | null;
    resolution_reason?: string | null;
    accepted_until?: string | null;
    occurrences_count?: number;
    first_seen_at?: string;
    scanned_at?: string;
};

const priorityClass: Record<string, string> = {
    urgent: 'bg-red-500/15 text-red-500',
    high: 'bg-orange-500/15 text-orange-500',
    medium: 'bg-yellow-500/15 text-yellow-500',
    low: 'bg-muted text-muted-foreground',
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

type SbomDiff = {
    added: string[];
    removed: string[];
    updated: string[];
};

type ScanRun = {
    id: number;
    repository: string | null;
    repository_id: number;
    status: 'queued' | 'running' | 'completed' | 'failed';
    triggered_by?: string;
    critical: number;
    high: number;
    medium: number;
    low: number;
    packages_count: number;
    vulnerable_packages_count: number;
    error: string | null;
    created_at: string;
    vulnerabilities: Vulnerability[];
    sbom_diff?: SbomDiff | null;
};

type LicenseEntry = {
    package: string;
    license: string;
    restrictive: boolean;
};

function VulnerabilityRow({
    vulnerability,
    base,
    teamMembers,
}: {
    vulnerability: Vulnerability;
    base: string;
    teamMembers: TeamMember[];
}) {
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

        router.patch(`${base}/findings/${vulnerability.id}`, body, { preserveScroll: true });
    };

    const assign = (value: string) => {
        router.patch(
            `${base}/findings/${vulnerability.id}`,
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
            `${base}/findings/${vulnerability.id}/comments`,
            { comment },
            { preserveScroll: true, onSuccess: () => toast.success('Comment added') },
        );
    };

    return (
        <li className="space-y-1 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`text-xs font-semibold uppercase ${severityClass[vulnerability.severity]}`}>
                    {vulnerability.severity}
                </span>
                <span className="font-medium text-foreground">{vulnerability.title}</span>
                <Badge variant="outline">{vulnerability.repository}</Badge>
                {vulnerability.status && (
                    <Badge variant={statusVariant[vulnerability.status]}>{statusLabel[vulnerability.status]}</Badge>
                )}
                {vulnerability.priority && (
                    <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${priorityClass[vulnerability.priority]}`}
                        title="Logwatch's own priority heuristic — not a CVSS score"
                    >
                        {vulnerability.priority}
                    </span>
                )}
                {typeof vulnerability.cvss_score === 'number' && (
                    <span className="text-[11px] text-muted-foreground" title={vulnerability.cvss_vector ?? ''}>
                        CVSS {vulnerability.cvss_score.toFixed(1)}
                    </span>
                )}
                {typeof vulnerability.is_direct === 'boolean' && (
                    <Badge variant="outline">
                        {vulnerability.is_direct ? 'Direct dependency' : 'Transitive dependency'}
                    </Badge>
                )}
            </div>
            <p className="text-xs text-muted-foreground">{vulnerability.detail}</p>
            {vulnerability.evidence && <p className="text-xs text-muted-foreground">{vulnerability.evidence}</p>}
            {vulnerability.remediation && <p className="text-xs text-foreground">Fix: {vulnerability.remediation}</p>}
            {vulnerability.depended_on_by && vulnerability.depended_on_by.length > 0 && (
                <p className="text-xs text-muted-foreground">
                    Depended on by: {vulnerability.depended_on_by.join(', ')}
                </p>
            )}
            {vulnerability.resolution_reason && (
                <p className="text-xs text-muted-foreground italic">
                    {vulnerability.status === 'accepted' ? 'Accepted' : 'Dismissed'}: {vulnerability.resolution_reason}
                    {vulnerability.accepted_until &&
                        ` — review by ${new Date(vulnerability.accepted_until).toLocaleDateString()}`}
                </p>
            )}

            {vulnerability.id && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Select
                        value={vulnerability.status ?? 'open'}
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
                        value={vulnerability.assigned_to ? String(vulnerability.assigned_to) : 'unassigned'}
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

                    {typeof vulnerability.occurrences_count === 'number' && (
                        <span className="ml-auto text-[11px] text-muted-foreground">
                            Seen {vulnerability.occurrences_count}x
                            {vulnerability.first_seen_at &&
                                ` · since ${new Date(vulnerability.first_seen_at).toLocaleDateString()}`}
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

export default function SupplyChainIndex({
    overview,
    vulnerabilities,
    scans,
    repositories,
    team_members: teamMembers,
    licenses,
}: {
    overview: Overview;
    vulnerabilities: Vulnerability[];
    scans: ScanRun[];
    repositories: Repository[];
    team_members: TeamMember[];
    licenses: LicenseEntry[];
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;

    // Lets the Connected Repositories page link straight into a filtered view (e.g. clicking
    // "Supply chain (1)" on a repo row) instead of just showing problems with no route into triage.
    const initialRepositoryFilter =
        typeof window !== 'undefined'
            ? (new URLSearchParams(window.location.search).get('repository') ?? 'all')
            : 'all';

    const [repositoryFilter, setRepositoryFilter] = useState<string>(initialRepositoryFilter);
    const [severityFilter, setSeverityFilter] = useState<string>('all');
    const [expandedScan, setExpandedScan] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState('vulnerabilities');

    const drillIntoSeverity = (severity: string) => {
        setSeverityFilter(severity);
        setActiveTab('vulnerabilities');
    };

    const filteredVulnerabilities = useMemo(() => {
        return vulnerabilities
            .filter(
                (vulnerability) =>
                    repositoryFilter === 'all' || String(vulnerability.repository_id) === repositoryFilter,
            )
            .filter((vulnerability) => severityFilter === 'all' || vulnerability.severity === severityFilter)
            .sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity));
    }, [vulnerabilities, repositoryFilter, severityFilter]);

    const filteredScans = useMemo(() => {
        return scans.filter((scan) => repositoryFilter === 'all' || String(scan.repository_id) === repositoryFilter);
    }, [scans, repositoryFilter]);

    const rescan = (repositoryId: number) => {
        router.post(
            `${base}/repositories/${repositoryId}/supply-chain`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Dependency scan started'),
            },
        );
    };

    const tiles = [
        {
            label: 'Vulnerabilities',
            value: overview.total_vulnerabilities,
            icon: AlertTriangle,
            onClick: () => drillIntoSeverity('all'),
        },
        {
            label: 'Vulnerable Packages',
            value: overview.vulnerable_packages_count,
            icon: Package,
            onClick: () => drillIntoSeverity('all'),
        },
        {
            label: 'Packages Scanned',
            value: overview.packages_count,
            icon: Boxes,
            onClick: () => setActiveTab('history'),
        },
        {
            label: 'Repositories Scanned',
            value: `${overview.repositories_scanned}/${overview.repositories_connected}`,
            icon: ShieldCheck,
            onClick: () => router.visit(`${base}/repositories`),
        },
        {
            label: 'Restrictive Licenses',
            value: overview.license_risk_count,
            icon: Boxes,
            onClick: () => setActiveTab('licenses'),
        },
    ];

    return (
        <>
            <Head title="Supply Chain Scans" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Supply Chain Scans
                        <span className="ml-2 text-base font-normal text-muted-foreground">
                            SCA – Software Composition Analysis
                        </span>
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Dependency vulnerabilities across every connected repository's lockfiles — outdated and
                        vulnerable packages, license risk and the SBOM, checked against OSV.dev, Grype and Syft.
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
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList>
                        <TabsTrigger value="vulnerabilities">
                            <Package className="mr-1.5 size-3.5" />
                            Vulnerabilities
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            <History className="mr-1.5 size-3.5" />
                            Scan History
                        </TabsTrigger>
                        <TabsTrigger value="licenses">
                            <Boxes className="mr-1.5 size-3.5" />
                            Licenses
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="vulnerabilities">
                        <Card className="overflow-hidden border-border bg-card shadow-2xl">
                            {filteredVulnerabilities.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                                    <ShieldCheck className="size-6" />
                                    No vulnerabilities match these filters.
                                </div>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {filteredVulnerabilities.map((vulnerability, index) => (
                                        <VulnerabilityRow
                                            key={index}
                                            vulnerability={vulnerability}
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
                                        const hasVulnerabilities = scan.vulnerabilities.length > 0;

                                        return (
                                            <li key={scan.id}>
                                                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                                                    <button
                                                        type="button"
                                                        disabled={!hasVulnerabilities}
                                                        onClick={() => setExpandedScan(isOpen ? null : scan.id)}
                                                        className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-default"
                                                    >
                                                        {hasVulnerabilities ? (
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
                                                                {scan.packages_count} packages
                                                            </p>
                                                            {scan.error && (
                                                                <p className="text-xs text-red-500">{scan.error}</p>
                                                            )}
                                                            {scan.sbom_diff &&
                                                                (scan.sbom_diff.added.length > 0 ||
                                                                    scan.sbom_diff.removed.length > 0 ||
                                                                    scan.sbom_diff.updated.length > 0) && (
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {scan.sbom_diff.added.length > 0 && (
                                                                            <span className="text-emerald-500">
                                                                                +{scan.sbom_diff.added.length}{' '}
                                                                                added{' '}
                                                                            </span>
                                                                        )}
                                                                        {scan.sbom_diff.removed.length > 0 && (
                                                                            <span className="text-red-500">
                                                                                -{scan.sbom_diff.removed.length}{' '}
                                                                                removed{' '}
                                                                            </span>
                                                                        )}
                                                                        {scan.sbom_diff.updated.length > 0 && (
                                                                            <span>
                                                                                {scan.sbom_diff.updated.length} updated
                                                                            </span>
                                                                        )}
                                                                    </p>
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
                                                {isOpen && hasVulnerabilities && (
                                                    <ul className="divide-y divide-border border-t border-border bg-muted/20">
                                                        {scan.vulnerabilities.map((vulnerability, index) => (
                                                            <VulnerabilityRow
                                                                key={index}
                                                                vulnerability={vulnerability}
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

                    <TabsContent value="licenses">
                        <Card className="overflow-hidden border-border bg-card shadow-2xl">
                            {licenses.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                                    <Boxes className="size-6" />
                                    No license data yet — run a scan to generate an SBOM.
                                </div>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {licenses.map((entry, index) => (
                                        <li
                                            key={`${entry.package}-${index}`}
                                            className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-sm"
                                        >
                                            <span className="font-medium text-foreground">{entry.package}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-muted-foreground">
                                                    {entry.license || 'Unknown'}
                                                </span>
                                                {entry.restrictive && (
                                                    <Badge variant="destructive">
                                                        <AlertTriangle className="mr-1 size-3" />
                                                        Restrictive
                                                    </Badge>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
