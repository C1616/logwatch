import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    CircleDashed,
    Github,
    Gitlab,
    Loader2,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PatchButton } from '@/components/patch-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

type Provider = 'github' | 'gitlab';

type Vulnerability = {
    id: string;
    aliases: string[];
    package: string;
    version: string;
    ecosystem: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    summary: string;
    fixed_in: string | null;
};

type LicenseRisk = {
    package: string;
    version: string;
    ecosystem: string;
    license: string | null;
    risk: boolean;
};

type SupplyChain = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    packages_count: number;
    vulnerable_packages_count: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    manifests: string[];
    error: string | null;
    scanned_at: string;
    vulnerabilities: Vulnerability[];
    license_risk_count: number;
    licenses: LicenseRisk[];
    open_findings_count: number;
};

type CodeFinding = {
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    rule: string;
    file: string | null;
    line: number | null;
};

type RuleExceptionRow = {
    id: number;
    rule: string;
    reason: string;
};

type CodeScan = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    files_scanned_count: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    error: string | null;
    scanned_at: string;
    findings: CodeFinding[];
    open_findings_count: number;
};

type ContainerFinding = {
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    file: string | null;
    line: number | null;
};

type ContainerScan = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    dockerfiles_scanned_count: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    error: string | null;
    scanned_at: string;
    findings: ContainerFinding[];
    open_findings_count: number;
};

type SecretFinding = {
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    detail: string;
    evidence: string;
    remediation: string;
    file: string | null;
    commit_sha: string;
    commit_message: string;
    commit_author: string | null;
    commit_date: string | null;
};

type SecretScan = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    commits_scanned_count: number;
    critical: number;
    high: number;
    error: string | null;
    scanned_at: string;
    findings: SecretFinding[];
    open_findings_count: number;
};

type CodeqlScan = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    language: string | null;
    critical: number;
    high: number;
    medium: number;
    low: number;
    error: string | null;
    scanned_at: string;
    open_findings_count: number;
};

type Repository = {
    id: number;
    provider: Provider;
    full_name: string;
    html_url: string | null;
    status: 'not_tested' | 'scanning' | 'scan_failed' | 'needs_attention' | 'clean';
    last_tested_at: string | null;
    last_scanned_at: string | null;
    open_findings_count: number;
    pr_reviews_enabled: boolean;
    block_merge_on_findings: boolean;
    auto_scan_on_push: boolean;
    auto_scan_daily: boolean;
    auto_scan_weekly: boolean;
    auto_patch_enabled: boolean;
    auto_patch_prs: number;
    auto_patch_latest_url: string | null;
    auto_patch_latest_error: string | null;
    production_facing: boolean;
    supply_chain: (SupplyChain & { sbom_available: boolean }) | null;
    code_scan: CodeScan | null;
    container_scan: ContainerScan | null;
    secret_scan: SecretScan | null;
    codeql_scan: CodeqlScan | null;
    rule_exceptions: RuleExceptionRow[];
};

type AvailableRepo = {
    id: number;
    full_name: string;
    html_url: string;
};

const statusLabel: Record<Repository['status'], string> = {
    not_tested: 'Not tested',
    scanning: 'Scanning…',
    scan_failed: 'Scan failed',
    needs_attention: 'Needs attention',
    clean: 'Scanned – clean',
};

const statusClass: Record<Repository['status'], string> = {
    not_tested: 'text-muted-foreground',
    scanning: 'text-muted-foreground',
    scan_failed: 'text-red-500',
    needs_attention: 'text-yellow-500',
    clean: 'text-emerald-500',
};

const severityClass: Record<Vulnerability['severity'], string> = {
    critical: 'text-red-500',
    high: 'text-orange-500',
    medium: 'text-yellow-500',
    low: 'text-muted-foreground',
};

export default function RepositoriesIndex({
    repositories,
    githubConnected,
    githubInstallationId,
    gitlabConfigured,
    gitlabConnected,
    gitlabAccount,
    githubWebhookConfigured,
}: {
    repositories: Repository[];
    githubConnected: boolean;
    githubInstallationId: string | null;
    gitlabConfigured: boolean;
    gitlabConnected: boolean;
    gitlabAccount: string | null;
    githubWebhookConfigured: boolean;
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;
    const pageErrors = props.errors ?? {};

    const [search, setSearch] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [provider, setProvider] = useState<Provider>('github');
    const [loadingAvailable, setLoadingAvailable] = useState(false);
    const [available, setAvailable] = useState<AvailableRepo[]>([]);
    const [availableSearch, setAvailableSearch] = useState('');
    const [selected, setSelected] = useState<Set<number>>(new Set());
    const [loadError, setLoadError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [detailsFor, setDetailsFor] = useState<Repository | null>(null);
    const [codeScanDetailsFor, setCodeScanDetailsFor] =
        useState<Repository | null>(null);
    const [containerDetailsFor, setContainerDetailsFor] =
        useState<Repository | null>(null);
    const [secretDetailsFor, setSecretDetailsFor] = useState<Repository | null>(
        null,
    );
    const [scanNowFor, setScanNowFor] = useState<Repository | null>(null);
    const [scanNowSelection, setScanNowSelection] = useState<Set<string>>(
        new Set(['code', 'secrets', 'supply_chain', 'container']),
    );
    const [autoScanFor, setAutoScanFor] = useState<Repository | null>(null);
    const [autoScanDraft, setAutoScanDraft] = useState({
        push: false,
        daily: false,
        weekly: false,
        productionFacing: false,
    });

    const isProviderReady =
        provider === 'github' ? githubConnected : gitlabConnected;

    const filtered = useMemo(
        () =>
            repositories.filter((repo) =>
                repo.full_name.toLowerCase().includes(search.toLowerCase()),
            ),
        [repositories, search],
    );

    const filteredAvailable = useMemo(
        () =>
            available.filter((repo) =>
                repo.full_name
                    .toLowerCase()
                    .includes(availableSearch.toLowerCase()),
            ),
        [available, availableSearch],
    );

    const scanning = repositories.some((repo) => repo.status === 'scanning');

    // Refresh while a dependency scan is still running.
    useEffect(() => {
        if (!scanning) {
            return;
        }

        const timer = setInterval(
            () => router.reload({ only: ['repositories'] }),
            4000,
        );

        return () => clearInterval(timer);
    }, [scanning]);

    const loadAvailable = (which: Provider) => {
        setSelected(new Set());
        setAvailable([]);
        setLoadError(null);

        if (which === 'github' ? !githubConnected : !gitlabConnected) {
            return;
        }

        setLoadingAvailable(true);

        fetch(`${base}/repositories/available?provider=${which}`, {
            headers: { Accept: 'application/json' },
        })
            .then(async (res) => {
                const json = await res.json();

                if (!res.ok) {
                    throw new Error(
                        json.message || 'Could not load repositories.',
                    );
                }

                setAvailable(json.repositories);
            })
            .catch((err) => setLoadError(err.message))
            .finally(() => setLoadingAvailable(false));
    };

    const openAddDialog = () => {
        const initial: Provider =
            !githubConnected && gitlabConnected ? 'gitlab' : 'github';

        setProvider(initial);
        setAvailableSearch('');
        setIsAddOpen(true);
        loadAvailable(initial);
    };

    // When the dialog is open and the user comes back from granting the GitHub App access to
    // more repositories (a separate tab — GitHub itself requires that consent step, it can't
    // happen inside Logwatch), refresh the list the moment this tab regains focus, so the newly
    // granted repos just appear without the user having to close and reopen the dialog.
    useEffect(() => {
        if (!isAddOpen) {
            return;
        }

        const onFocus = () => loadAvailable(provider);
        window.addEventListener('focus', onFocus);

        return () => window.removeEventListener('focus', onFocus);
    }, [isAddOpen, provider]);

    const switchProvider = (next: Provider) => {
        setProvider(next);
        setAvailableSearch('');
        loadAvailable(next);
    };

    const toggle = (id: number) => {
        setSelected((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    const toggleAll = () => {
        if (selected.size === filteredAvailable.length) {
            setSelected(new Set());
        } else {
            setSelected(new Set(filteredAvailable.map((r) => r.id)));
        }
    };

    const submitAdd = () => {
        const chosen = available.filter((r) => selected.has(r.id));

        if (chosen.length === 0) {
            return;
        }

        setSubmitting(true);
        router.post(
            `${base}/repositories`,
            { provider, repositories: chosen },
            {
                onSuccess: () => {
                    toast.success('Repositories added');
                    setIsAddOpen(false);
                },
                onError: () => toast.error('Could not add repositories'),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const removeRepo = (repo: Repository) => {
        if (!confirm(`Remove ${repo.full_name}?`)) {
            return;
        }

        router.delete(`${base}/repositories/${repo.id}`, {
            onSuccess: () => toast.success('Repository removed'),
        });
    };

    const togglePrReviews = (repo: Repository) => {
        router.patch(
            `${base}/repositories/${repo.id}`,
            { pr_reviews_enabled: !repo.pr_reviews_enabled },
            { preserveScroll: true },
        );
    };

    const suppressCodeFinding = (repositoryId: number, finding: CodeFinding) => {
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

    const removeRuleException = (
        repositoryId: number,
        exception: RuleExceptionRow,
    ) => {
        if (!confirm(`Stop suppressing "${exception.rule}"?`)) {
            return;
        }

        router.delete(
            `${base}/repositories/${repositoryId}/rule-exceptions/${exception.id}`,
            { preserveScroll: true },
        );
    };

    const toggleAutoScanOnPush = (repo: Repository) => {
        router.patch(
            `${base}/repositories/${repo.id}`,
            { auto_scan_on_push: !repo.auto_scan_on_push },
            { preserveScroll: true },
        );
    };

    const openScanNow = (repo: Repository) => {
        setScanNowSelection(
            new Set(['code', 'secrets', 'supply_chain', 'container']),
        );
        setScanNowFor(repo);
    };

    const toggleScanNowScanner = (key: string) => {
        setScanNowSelection((prev) => {
            const next = new Set(prev);
            if (next.has(key)) {
                next.delete(key);
            } else {
                next.add(key);
            }
            return next;
        });
    };

    const submitScanNow = () => {
        if (!scanNowFor || scanNowSelection.size === 0) {
            return;
        }

        router.post(
            `${base}/repositories/${scanNowFor.id}/scan-now`,
            { scanners: Array.from(scanNowSelection) },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Scan(s) started');
                    setScanNowFor(null);
                },
            },
        );
    };

    const openAutoScan = (repo: Repository) => {
        setAutoScanDraft({
            push: repo.auto_scan_on_push,
            daily: repo.auto_scan_daily,
            weekly: repo.auto_scan_weekly,
            productionFacing: repo.production_facing,
        });
        setAutoScanFor(repo);
    };

    const submitAutoScan = () => {
        if (!autoScanFor) {
            return;
        }

        router.patch(
            `${base}/repositories/${autoScanFor.id}`,
            {
                auto_scan_on_push: autoScanDraft.push,
                auto_scan_daily: autoScanDraft.daily,
                auto_scan_weekly: autoScanDraft.weekly,
                production_facing: autoScanDraft.productionFacing,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Automatic scanning updated');
                    setAutoScanFor(null);
                },
            },
        );
    };

    const toggleBlockMerge = (repo: Repository) => {
        router.patch(
            `${base}/repositories/${repo.id}`,
            { block_merge_on_findings: !repo.block_merge_on_findings },
            { preserveScroll: true },
        );
    };

    const recommendBlockMerge = (repo: Repository) => {
        if (
            !confirm(
                `${repo.full_name} has exposed secrets and merging isn't blocked on findings. Turn on "Block merge" (and PR reviews, if not already on) now?`,
            )
        ) {
            return;
        }

        router.patch(
            `${base}/repositories/${repo.id}`,
            {
                pr_reviews_enabled: true,
                block_merge_on_findings: true,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success('Block merge enabled for this repository'),
            },
        );
    };

    const toggleAutoPatch = (repo: Repository) => {
        if (
            !repo.auto_patch_enabled &&
            !confirm(
                `Let Logwatch automatically open pull requests with AI-generated fixes for critical and high code findings on ${repo.full_name}? Every fix still needs your review before merging.`,
            )
        ) {
            return;
        }

        router.patch(
            `${base}/repositories/${repo.id}`,
            { auto_patch_enabled: !repo.auto_patch_enabled },
            { preserveScroll: true },
        );
    };

    const ScanLabel = ({
        scan,
        label,
        count,
        onClick,
    }: {
        scan: { status: string; error: string | null } | null;
        label: string;
        count: number;
        onClick: () => void;
    }) => {
        if (scan && (scan.status === 'queued' || scan.status === 'running')) {
            return (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Loader2 className="size-3 animate-spin" />
                    {label}: Scanning…
                </span>
            );
        }

        if (scan && scan.status === 'failed') {
            return (
                <button
                    type="button"
                    onClick={onClick}
                    title={scan.error ?? ''}
                    className="text-red-500 hover:underline"
                >
                    {label}: Failed
                </button>
            );
        }

        return (
            <button
                type="button"
                onClick={onClick}
                className={`hover:underline ${
                    count > 0 ? 'text-red-500' : 'text-muted-foreground'
                }`}
            >
                {label} ({count})
            </button>
        );
    };

    const ProviderIcon = ({ name }: { name: Provider }) =>
        name === 'gitlab' ? (
            <Gitlab className="size-4 text-muted-foreground" />
        ) : (
            <Github className="size-4 text-muted-foreground" />
        );

    return (
        <>
            <Head title="Repositories" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Repositories
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Source repositories connected for pentesting, PR
                            reviews and dependency scanning.
                        </p>
                    </div>
                    <Button className="gap-2" onClick={openAddDialog}>
                        <Plus className="size-4" />
                        Add repository
                    </Button>
                </div>

                {(pageErrors.gitlab || pageErrors.scan) && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                        {pageErrors.gitlab || pageErrors.scan}
                    </div>
                )}

                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search repositories..."
                        className="pl-9"
                    />
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border text-left text-xs text-muted-foreground">
                                <th className="px-4 py-3 font-medium">
                                    Repository
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Findings
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    PR reviews
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Block merge
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Auto-patch
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Security scans
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Auto scan
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Last scanned
                                </th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.map((repo) => (
                                <tr key={repo.id}>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2 font-medium text-foreground">
                                            <ProviderIcon
                                                name={repo.provider}
                                            />
                                            {repo.full_name}
                                            {repo.production_facing && (
                                                <Badge
                                                    variant="outline"
                                                    title="Production-facing — raises this repository's finding priority"
                                                >
                                                    Production
                                                </Badge>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex items-center gap-1.5 ${statusClass[repo.status]}`}
                                        >
                                            {repo.status === 'scanning' ? (
                                                <Loader2 className="size-3.5 animate-spin" />
                                            ) : repo.status === 'scan_failed' ? (
                                                <XCircle className="size-3.5" />
                                            ) : repo.status === 'needs_attention' ? (
                                                <AlertTriangle className="size-3.5" />
                                            ) : repo.status === 'clean' ? (
                                                <CheckCircle2 className="size-3.5" />
                                            ) : (
                                                <CircleDashed className="size-3.5" />
                                            )}
                                            {statusLabel[repo.status]}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {repo.open_findings_count > 0 ? (
                                            <span className="font-medium text-red-500">
                                                {repo.open_findings_count}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                0
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Button
                                            variant={
                                                repo.pr_reviews_enabled
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                togglePrReviews(repo)
                                            }
                                        >
                                            {repo.pr_reviews_enabled
                                                ? 'On'
                                                : 'Off'}
                                        </Button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Button
                                            variant={
                                                repo.block_merge_on_findings
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            disabled={
                                                !repo.pr_reviews_enabled
                                            }
                                            title={
                                                repo.pr_reviews_enabled
                                                    ? 'Fail the GitHub check (and block merging, if required) when a PR introduces a critical or high finding'
                                                    : 'Turn on PR reviews first'
                                            }
                                            onClick={() =>
                                                toggleBlockMerge(repo)
                                            }
                                        >
                                            {repo.block_merge_on_findings
                                                ? 'On'
                                                : 'Off'}
                                        </Button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Button
                                            variant={
                                                repo.auto_patch_enabled
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                toggleAutoPatch(repo)
                                            }
                                        >
                                            {repo.auto_patch_enabled
                                                ? 'On'
                                                : 'Off'}
                                        </Button>
                                        {repo.auto_patch_enabled &&
                                            repo.auto_patch_prs > 0 &&
                                            repo.auto_patch_latest_url && (
                                                <a
                                                    href={
                                                        repo.auto_patch_latest_url
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-1 block text-[11px] text-muted-foreground hover:text-foreground"
                                                >
                                                    {repo.auto_patch_prs} PR
                                                    {repo.auto_patch_prs === 1
                                                        ? ''
                                                        : 's'}{' '}
                                                    opened
                                                </a>
                                            )}
                                        {repo.auto_patch_enabled &&
                                            repo.auto_patch_prs === 0 &&
                                            repo.auto_patch_latest_error && (
                                                <span
                                                    className="mt-1 block max-w-[140px] truncate text-[11px] text-red-500"
                                                    title={
                                                        repo.auto_patch_latest_error
                                                    }
                                                >
                                                    Last try failed
                                                </span>
                                            )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                            <ScanLabel
                                                scan={repo.code_scan}
                                                label="Code"
                                                count={
                                                    repo.code_scan
                                                        ?.open_findings_count ??
                                                    0
                                                }
                                                onClick={() =>
                                                    router.visit(
                                                        `${base}/code-scans?repository=${repo.id}`,
                                                    )
                                                }
                                            />
                                            <ScanLabel
                                                scan={repo.secret_scan}
                                                label="Secrets"
                                                count={
                                                    repo.secret_scan
                                                        ?.open_findings_count ??
                                                    0
                                                }
                                                onClick={() =>
                                                    router.visit(
                                                        `${base}/code-scans?repository=${repo.id}&category=secrets`,
                                                    )
                                                }
                                            />
                                            <ScanLabel
                                                scan={repo.supply_chain}
                                                label="Supply chain"
                                                count={
                                                    repo.supply_chain
                                                        ?.open_findings_count ??
                                                    0
                                                }
                                                onClick={() =>
                                                    router.visit(
                                                        `${base}/supply-chain?repository=${repo.id}`,
                                                    )
                                                }
                                            />
                                            <ScanLabel
                                                scan={repo.container_scan}
                                                label="Container"
                                                count={
                                                    repo.container_scan
                                                        ?.open_findings_count ??
                                                    0
                                                }
                                                onClick={() =>
                                                    setContainerDetailsFor(
                                                        repo,
                                                    )
                                                }
                                            />
                                        </div>
                                        {repo.secret_scan &&
                                            repo.secret_scan
                                                .open_findings_count > 0 &&
                                            !repo.block_merge_on_findings && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        recommendBlockMerge(
                                                            repo,
                                                        )
                                                    }
                                                    className="mt-1 flex items-center gap-1 text-[11px] text-yellow-500 hover:underline"
                                                    title="Exposed credentials are the worst thing to let merge. Turn on Block merge for this repository?"
                                                >
                                                    <AlertTriangle className="size-3" />
                                                    Secrets found — block
                                                    merge is off
                                                </button>
                                            )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Button
                                            variant={
                                                repo.auto_scan_on_push ||
                                                repo.auto_scan_daily ||
                                                repo.auto_scan_weekly
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() => openAutoScan(repo)}
                                        >
                                            {[
                                                repo.auto_scan_on_push &&
                                                    'Push',
                                                repo.auto_scan_daily &&
                                                    'Daily',
                                                repo.auto_scan_weekly &&
                                                    'Weekly',
                                            ]
                                                .filter(Boolean)
                                                .join(' + ') || 'Off'}
                                        </Button>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {repo.last_scanned_at
                                            ? new Date(
                                                  repo.last_scanned_at,
                                              ).toLocaleString()
                                            : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                size="sm"
                                                onClick={() =>
                                                    openScanNow(repo)
                                                }
                                            >
                                                Scan now
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-red-500 hover:bg-red-500/10"
                                                onClick={() =>
                                                    removeRepo(repo)
                                                }
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
                        Showing {filtered.length} of {repositories.length}{' '}
                        repositories
                    </div>
                </div>

                {!githubWebhookConfigured &&
                    repositories.some(
                        (r) => r.provider === 'github' && r.pr_reviews_enabled,
                    ) && (
                        <p className="text-xs text-muted-foreground">
                            PR reviews run when GitHub sends pull request
                            events. Turn on the GitHub App webhook and save its
                            secret in Instance Admin to start receiving them.
                        </p>
                    )}

                {repositories.some(
                    (r) => r.provider === 'gitlab' && r.pr_reviews_enabled,
                ) && (
                    <p className="text-xs text-muted-foreground">
                        GitLab MR reviews need a webhook secret saved in
                        Instance Admin. Logwatch then registers the webhook on each
                        GitLab project automatically when it's added here.
                    </p>
                )}

                {repositories.some((r) => r.auto_patch_enabled) && (
                    <p className="text-xs text-muted-foreground">
                        With auto-patch on, each code scan automatically has
                        Logwatch commit an AI-generated fix to a new branch and open
                        a pull/merge request for its most severe critical and
                        high findings (up to {2} per scan; repeats are skipped).
                        It never pushes directly to your default branch, and
                        every fix still needs your review before merging.
                    </p>
                )}
            </div>

            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="border-border bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>Add Repositories</DialogTitle>
                        <DialogDescription>
                            Select repositories from your connected
                            integrations.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex gap-2">
                        <Button
                            variant={
                                provider === 'github' ? 'default' : 'outline'
                            }
                            size="sm"
                            className="gap-2"
                            onClick={() => switchProvider('github')}
                        >
                            <Github className="size-4" />
                            GitHub
                        </Button>
                        <Button
                            variant={
                                provider === 'gitlab' ? 'default' : 'outline'
                            }
                            size="sm"
                            className="gap-2"
                            onClick={() => switchProvider('gitlab')}
                        >
                            <Gitlab className="size-4" />
                            GitLab
                        </Button>
                    </div>

                    {!isProviderReady ? (
                        <div className="space-y-3 rounded-lg border border-border p-6 text-center text-sm">
                            {provider === 'github' && (
                                <>
                                    <p className="text-muted-foreground">
                                        Connect your GitHub account to choose
                                        repositories.
                                    </p>
                                    <Button
                                        onClick={() =>
                                            (window.location.href =
                                                '/onboarding/github/connect')
                                        }
                                    >
                                        Connect GitHub
                                    </Button>
                                </>
                            )}
                            {provider === 'gitlab' && !gitlabConfigured && (
                                <p className="text-muted-foreground">
                                    GitLab isn&apos;t set up on this instance
                                    yet. The instance admin can add the GitLab
                                    application in Instance Admin.
                                </p>
                            )}
                            {provider === 'gitlab' && gitlabConfigured && (
                                <>
                                    <p className="text-muted-foreground">
                                        Connect your GitLab account to choose
                                        projects.
                                    </p>
                                    <Button
                                        onClick={() =>
                                            (window.location.href = `${base}/gitlab/connect`)
                                        }
                                    >
                                        Connect GitLab
                                    </Button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {provider === 'gitlab' && gitlabAccount && (
                                <p className="text-xs text-muted-foreground">
                                    Connected as @{gitlabAccount}
                                </p>
                            )}
                            {provider === 'github' && githubInstallationId && (
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <button
                                        type="button"
                                        className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                                        onClick={() =>
                                            window.open(
                                                `https://github.com/settings/installations/${githubInstallationId}`,
                                                '_blank',
                                                'noopener,noreferrer',
                                            )
                                        }
                                    >
                                        Don&apos;t see a repo? Manage GitHub access
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                                        onClick={() => loadAvailable(provider)}
                                        disabled={loadingAvailable}
                                    >
                                        <RefreshCw
                                            className={`size-3 ${loadingAvailable ? 'animate-spin' : ''}`}
                                        />
                                        Refresh
                                    </button>
                                </div>
                            )}
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={availableSearch}
                                    onChange={(e) =>
                                        setAvailableSearch(e.target.value)
                                    }
                                    placeholder="Search repositories..."
                                    className="pl-9"
                                />
                            </div>

                            <div className="max-h-72 overflow-y-auto rounded-lg border border-border">
                                {loadingAvailable && (
                                    <div className="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
                                        <Loader2 className="size-4 animate-spin" />
                                        Loading repositories...
                                    </div>
                                )}

                                {!loadingAvailable && loadError && (
                                    <div className="p-6 text-center text-sm text-red-500">
                                        {loadError}
                                    </div>
                                )}

                                {!loadingAvailable &&
                                    !loadError &&
                                    filteredAvailable.length === 0 && (
                                        <div className="space-y-3 p-6 text-center text-sm text-muted-foreground">
                                            <p>
                                                {provider === 'github'
                                                    ? "Every repository your GitHub App installation can see is already connected."
                                                    : 'No repositories to add.'}
                                            </p>
                                            {provider === 'github' &&
                                                githubInstallationId && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                window.open(
                                                                    `https://github.com/settings/installations/${githubInstallationId}`,
                                                                    '_blank',
                                                                    'noopener,noreferrer',
                                                                )
                                                            }
                                                        >
                                                            Grant access to more repositories on GitHub
                                                        </Button>
                                                        <p className="text-xs">
                                                            Opens GitHub's app
                                                            settings, where you
                                                            can add more
                                                            repositories to
                                                            this
                                                            installation.
                                                            Come back and
                                                            reopen this dialog
                                                            afterward.
                                                        </p>
                                                    </>
                                                )}
                                        </div>
                                    )}

                                {!loadingAvailable &&
                                    !loadError &&
                                    filteredAvailable.map((repo) => (
                                        <label
                                            key={repo.id}
                                            className="flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 hover:bg-muted/40"
                                        >
                                            <Checkbox
                                                checked={selected.has(repo.id)}
                                                onCheckedChange={() =>
                                                    toggle(repo.id)
                                                }
                                            />
                                            <ProviderIcon name={provider} />
                                            <span className="text-sm text-foreground">
                                                {repo.full_name}
                                            </span>
                                        </label>
                                    ))}
                            </div>
                        </div>
                    )}

                    <DialogFooter className="flex items-center justify-between sm:justify-between">
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={
                                loadingAvailable ||
                                filteredAvailable.length === 0
                            }
                            onClick={toggleAll}
                        >
                            {selected.size === filteredAvailable.length &&
                            filteredAvailable.length > 0
                                ? 'Deselect all'
                                : 'Select all'}
                        </Button>
                        <div className="flex gap-2">
                            <Button
                                variant="ghost"
                                onClick={() => setIsAddOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={selected.size === 0 || submitting}
                                onClick={submitAdd}
                            >
                                {submitting && (
                                    <Loader2 className="size-4 animate-spin" />
                                )}
                                Add
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={detailsFor !== null}
                onOpenChange={(open) => !open && setDetailsFor(null)}
            >
                <DialogContent className="w-[95vw] border-border bg-background text-foreground sm:max-w-5xl">
                    <DialogHeader>
                        <DialogTitle>{detailsFor?.full_name}</DialogTitle>
                        <DialogDescription>
                            {detailsFor?.supply_chain
                                ? `${detailsFor.supply_chain.packages_count} packages from ${detailsFor.supply_chain.manifests.join(', ')} checked against OSV.dev.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {detailsFor?.supply_chain && (
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-4 text-xs">
                                <span className={severityClass.critical}>
                                    {detailsFor.supply_chain.critical} critical
                                </span>
                                <span className={severityClass.high}>
                                    {detailsFor.supply_chain.high} high
                                </span>
                                <span className={severityClass.medium}>
                                    {detailsFor.supply_chain.medium} medium
                                </span>
                                <span className={severityClass.low}>
                                    {detailsFor.supply_chain.low} low
                                </span>
                            </div>

                            <div className="max-h-[65vh] overflow-y-auto rounded-lg border border-border">
                                {detailsFor.supply_chain.vulnerabilities
                                    .length === 0 ? (
                                    <p className="p-6 text-center text-sm text-muted-foreground">
                                        No known vulnerabilities in the pinned
                                        dependencies.
                                    </p>
                                ) : (
                                    detailsFor.supply_chain.vulnerabilities.map(
                                        (vuln, index) => (
                                            <div
                                                key={`${vuln.id}-${vuln.package}-${index}`}
                                                className="space-y-1 border-b border-border px-4 py-3 last:border-b-0"
                                            >
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span
                                                        className={`text-xs font-semibold uppercase ${severityClass[vuln.severity]}`}
                                                    >
                                                        {vuln.severity}
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {vuln.package}@
                                                        {vuln.version}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {vuln.aliases[0] ??
                                                            vuln.id}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {vuln.summary}
                                                </p>
                                                {vuln.fixed_in && (
                                                    <p className="text-xs text-foreground">
                                                        Fixed in {vuln.fixed_in}
                                                    </p>
                                                )}
                                            </div>
                                        ),
                                    )
                                )}
                            </div>

                            {detailsFor.supply_chain.licenses.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-medium text-foreground">
                                        License risks
                                    </p>
                                    <div className="max-h-48 overflow-y-auto rounded-lg border border-border">
                                        {detailsFor.supply_chain.licenses.map(
                                            (pkg, index) => (
                                                <div
                                                    key={`${pkg.package}-${index}`}
                                                    className="flex items-center justify-between gap-2 border-b border-border px-4 py-2 text-xs last:border-b-0"
                                                >
                                                    <span className="font-medium text-foreground">
                                                        {pkg.package}@
                                                        {pkg.version}
                                                    </span>
                                                    <span className="text-yellow-500">
                                                        {pkg.license ??
                                                            'No license declared'}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={codeScanDetailsFor !== null}
                onOpenChange={(open) => !open && setCodeScanDetailsFor(null)}
            >
                <DialogContent className="w-[95vw] border-border bg-background text-foreground sm:max-w-5xl">
                    <DialogHeader>
                        <DialogTitle>
                            {codeScanDetailsFor?.full_name}
                        </DialogTitle>
                        <DialogDescription>
                            {codeScanDetailsFor?.code_scan
                                ? `${codeScanDetailsFor.code_scan.files_scanned_count} files scanned for the same checks the PR review bot applies to new code.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {codeScanDetailsFor &&
                        codeScanDetailsFor.rule_exceptions.length > 0 && (
                            <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3">
                                <p className="text-xs font-medium text-foreground">
                                    Suppressed rules
                                </p>
                                <ul className="space-y-1">
                                    {codeScanDetailsFor.rule_exceptions.map(
                                        (exception) => (
                                            <li
                                                key={exception.id}
                                                className="flex items-center justify-between gap-2 text-xs text-muted-foreground"
                                            >
                                                <span>
                                                    <code>
                                                        {exception.rule}
                                                    </code>{' '}
                                                    — {exception.reason}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeRuleException(
                                                            codeScanDetailsFor.id,
                                                            exception,
                                                        )
                                                    }
                                                    className="shrink-0 hover:text-foreground"
                                                >
                                                    Remove
                                                </button>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>
                        )}

                    {codeScanDetailsFor?.code_scan && (
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-4 text-xs">
                                <span className={severityClass.critical}>
                                    {codeScanDetailsFor.code_scan.critical}{' '}
                                    critical
                                </span>
                                <span className={severityClass.high}>
                                    {codeScanDetailsFor.code_scan.high} high
                                </span>
                                <span className={severityClass.medium}>
                                    {codeScanDetailsFor.code_scan.medium} medium
                                </span>
                                <span className={severityClass.low}>
                                    {codeScanDetailsFor.code_scan.low} low
                                </span>
                            </div>

                            <div className="max-h-[65vh] overflow-y-auto rounded-lg border border-border">
                                {codeScanDetailsFor.code_scan.findings
                                    .length === 0 ? (
                                    <p className="p-6 text-center text-sm text-muted-foreground">
                                        No findings across the scanned files.
                                    </p>
                                ) : (
                                    codeScanDetailsFor.code_scan.findings.map(
                                        (finding, index) => (
                                            <div
                                                key={index}
                                                className="space-y-1 border-b border-border px-4 py-3 last:border-b-0"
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
                                                    {finding.file && (
                                                        <code className="text-xs text-muted-foreground">
                                                            {finding.file}:
                                                            {finding.line}
                                                        </code>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {finding.detail}
                                                </p>
                                                {finding.evidence && (
                                                    <pre className="overflow-x-auto rounded bg-muted p-2 text-xs">
                                                        {finding.evidence}
                                                    </pre>
                                                )}
                                                <p className="text-xs text-foreground">
                                                    Fix: {finding.remediation}
                                                </p>
                                                <div className="flex items-center gap-3">
                                                    <PatchButton
                                                        base={base}
                                                        repositoryId={
                                                            codeScanDetailsFor.id
                                                        }
                                                        finding={finding}
                                                        autoPatchEnabled={
                                                            codeScanDetailsFor.auto_patch_enabled
                                                        }
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            suppressCodeFinding(
                                                                codeScanDetailsFor.id,
                                                                finding,
                                                            )
                                                        }
                                                        className="text-xs text-muted-foreground hover:text-foreground"
                                                    >
                                                        Suppress
                                                    </button>
                                                </div>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={containerDetailsFor !== null}
                onOpenChange={(open) => !open && setContainerDetailsFor(null)}
            >
                <DialogContent className="w-[95vw] border-border bg-background text-foreground sm:max-w-5xl">
                    <DialogHeader>
                        <DialogTitle>
                            {containerDetailsFor?.full_name}
                        </DialogTitle>
                        <DialogDescription>
                            {containerDetailsFor?.container_scan
                                ? `${containerDetailsFor.container_scan.dockerfiles_scanned_count} Dockerfile(s) checked for tag pinning, EOL base images, secrets and root-user issues.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {containerDetailsFor?.container_scan && (
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-4 text-xs">
                                <span className={severityClass.critical}>
                                    {
                                        containerDetailsFor.container_scan
                                            .critical
                                    }{' '}
                                    critical
                                </span>
                                <span className={severityClass.high}>
                                    {containerDetailsFor.container_scan.high}{' '}
                                    high
                                </span>
                                <span className={severityClass.medium}>
                                    {containerDetailsFor.container_scan.medium}{' '}
                                    medium
                                </span>
                                <span className={severityClass.low}>
                                    {containerDetailsFor.container_scan.low} low
                                </span>
                            </div>

                            <div className="max-h-[65vh] overflow-y-auto rounded-lg border border-border">
                                {containerDetailsFor.container_scan.findings
                                    .length === 0 ? (
                                    <p className="p-6 text-center text-sm text-muted-foreground">
                                        No findings across the scanned
                                        Dockerfiles.
                                    </p>
                                ) : (
                                    containerDetailsFor.container_scan.findings.map(
                                        (finding, index) => (
                                            <div
                                                key={index}
                                                className="space-y-1 border-b border-border px-4 py-3 last:border-b-0"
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
                                                    {finding.file && (
                                                        <code className="text-xs text-muted-foreground">
                                                            {finding.file}:
                                                            {finding.line}
                                                        </code>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {finding.detail}
                                                </p>
                                                {finding.evidence && (
                                                    <pre className="overflow-x-auto rounded bg-muted p-2 text-xs">
                                                        {finding.evidence}
                                                    </pre>
                                                )}
                                                <p className="text-xs text-foreground">
                                                    Fix: {finding.remediation}
                                                </p>
                                                <PatchButton
                                                    base={base}
                                                    repositoryId={
                                                        containerDetailsFor.id
                                                    }
                                                    finding={finding}
                                                    autoPatchEnabled={
                                                        containerDetailsFor.auto_patch_enabled
                                                    }
                                                />
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={secretDetailsFor !== null}
                onOpenChange={(open) => !open && setSecretDetailsFor(null)}
            >
                <DialogContent className="w-[95vw] border-border bg-background text-foreground sm:max-w-5xl">
                    <DialogHeader>
                        <DialogTitle>{secretDetailsFor?.full_name}</DialogTitle>
                        <DialogDescription>
                            {secretDetailsFor?.secret_scan
                                ? `${secretDetailsFor.secret_scan.commits_scanned_count} recent commit(s) checked for secrets that were committed and later removed.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {secretDetailsFor?.secret_scan && (
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-4 text-xs">
                                <span className={severityClass.critical}>
                                    {secretDetailsFor.secret_scan.critical}{' '}
                                    critical
                                </span>
                                <span className={severityClass.high}>
                                    {secretDetailsFor.secret_scan.high} high
                                </span>
                            </div>

                            {secretDetailsFor.secret_scan.findings.length >
                                0 && (
                                <p className="rounded-md border border-red-500/20 bg-red-500/5 p-3 text-xs text-foreground">
                                    A secret in history is not undone by
                                    removing the commit — anyone who already
                                    cloned or forked the repository still has
                                    it. Rotate every credential found here.
                                </p>
                            )}

                            <div className="max-h-[65vh] overflow-y-auto rounded-lg border border-border">
                                {secretDetailsFor.secret_scan.findings
                                    .length === 0 ? (
                                    <p className="p-6 text-center text-sm text-muted-foreground">
                                        No leaked secrets found in the scanned
                                        history.
                                    </p>
                                ) : (
                                    secretDetailsFor.secret_scan.findings.map(
                                        (finding, index) => (
                                            <div
                                                key={index}
                                                className="space-y-1 border-b border-border px-4 py-3 last:border-b-0"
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
                                                    {finding.file && (
                                                        <code className="text-xs text-muted-foreground">
                                                            {finding.file}
                                                        </code>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {finding.detail}
                                                </p>
                                                <pre className="overflow-x-auto rounded bg-muted p-2 text-xs">
                                                    {finding.evidence}
                                                </pre>
                                                <p className="text-xs text-muted-foreground">
                                                    Committed{' '}
                                                    {finding.commit_date
                                                        ? new Date(
                                                              finding.commit_date,
                                                          ).toLocaleDateString()
                                                        : 'at an unknown date'}{' '}
                                                    by{' '}
                                                    {finding.commit_author ??
                                                        'an unknown author'}{' '}
                                                    (
                                                    <code>
                                                        {finding.commit_sha}
                                                    </code>
                                                    ) — &ldquo;
                                                    {finding.commit_message}
                                                    &rdquo;
                                                </p>
                                                <p className="text-xs text-foreground">
                                                    Fix: {finding.remediation}
                                                </p>
                                            </div>
                                        ),
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={scanNowFor !== null}
                onOpenChange={(open) => !open && setScanNowFor(null)}
            >
                <DialogContent className="border-border bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>Start security scan</DialogTitle>
                        <DialogDescription>
                            Select what you want to scan on{' '}
                            {scanNowFor?.full_name}.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3">
                        {[
                            {
                                key: 'code',
                                label: 'Code Scans (SAST – Static Application Security Testing)',
                                description:
                                    'Native rules, Semgrep, Gitleaks and CodeQL together.',
                            },
                            {
                                key: 'secrets',
                                label: 'Secret Scanning',
                                description:
                                    'Credentials and API keys committed to repository history.',
                            },
                            {
                                key: 'supply_chain',
                                label: 'Supply Chain (SCA – Software Composition Analysis)',
                                description:
                                    'Vulnerable dependencies, license risk and the SBOM.',
                            },
                            {
                                key: 'container',
                                label: 'Container & IaC Security',
                                description:
                                    'Dockerfiles, Kubernetes manifests and Terraform.',
                            },
                        ].map((scanner) => (
                            <label
                                key={scanner.key}
                                className="flex cursor-pointer items-start gap-3"
                            >
                                <Checkbox
                                    className="mt-0.5"
                                    checked={scanNowSelection.has(
                                        scanner.key,
                                    )}
                                    onCheckedChange={() =>
                                        toggleScanNowScanner(scanner.key)
                                    }
                                />
                                <span>
                                    <span className="block text-sm text-foreground">
                                        {scanner.label}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {scanner.description}
                                    </span>
                                </span>
                            </label>
                        ))}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setScanNowFor(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            disabled={scanNowSelection.size === 0}
                            onClick={submitScanNow}
                        >
                            Start selected scans
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={autoScanFor !== null}
                onOpenChange={(open) => !open && setAutoScanFor(null)}
            >
                <DialogContent className="border-border bg-background text-foreground">
                    <DialogHeader>
                        <DialogTitle>Automatic scanning settings</DialogTitle>
                        <DialogDescription>
                            When should scans run automatically for{' '}
                            {autoScanFor?.full_name}?
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3">
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={autoScanDraft.productionFacing}
                                onCheckedChange={() =>
                                    setAutoScanDraft((prev) => ({
                                        ...prev,
                                        productionFacing: !prev.productionFacing,
                                    }))
                                }
                            />
                            <span className="text-sm text-foreground">
                                This repository is production-facing
                            </span>
                        </label>
                        <p className="-mt-2 pl-7 text-xs text-muted-foreground">
                            Raises the Logwatch Priority of findings here — it&apos;s a weighting
                            signal, not a CVSS score.
                        </p>
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={autoScanDraft.push}
                                onCheckedChange={() =>
                                    setAutoScanDraft((prev) => ({
                                        ...prev,
                                        push: !prev.push,
                                    }))
                                }
                            />
                            <span className="text-sm text-foreground">
                                When code is pushed to the default branch
                            </span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={autoScanDraft.daily}
                                onCheckedChange={() =>
                                    setAutoScanDraft((prev) => ({
                                        ...prev,
                                        daily: !prev.daily,
                                        weekly: prev.daily
                                            ? prev.weekly
                                            : false,
                                    }))
                                }
                            />
                            <span className="text-sm text-foreground">
                                Daily security scan
                            </span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={autoScanDraft.weekly}
                                disabled={autoScanDraft.daily}
                                onCheckedChange={() =>
                                    setAutoScanDraft((prev) => ({
                                        ...prev,
                                        weekly: !prev.weekly,
                                    }))
                                }
                            />
                            <span className="text-sm text-foreground">
                                Weekly security scan (roughly every 7 days)
                            </span>
                        </label>
                        <p className="text-xs text-muted-foreground">
                            Pull requests are always reviewed automatically
                            when PR reviews are switched on for this
                            repository — that&apos;s configured separately,
                            in the PR reviews column.
                        </p>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setAutoScanFor(null)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={submitAutoScan}>
                            Use these settings
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
