import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    CheckCircle2,
    CircleDashed,
    GitBranch,
    Globe,
    Plus,
    Search,
    Server,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type AssetType = 'server' | 'website' | 'api' | 'domain' | 'repository';
type ManualAssetType = 'server' | 'website' | 'api' | 'domain';

type AssetDetails = {
    description: string | null;
    tags: string[];
    ownership: {
        business_owner: string | null;
        technical_owner: string | null;
        department: string | null;
        location: string | null;
    };
    risk: {
        environment: string;
        criticality: string;
        data_classification: string | null;
        internet_facing: boolean;
    };
    scanning: {
        enabled: boolean;
        profile: string;
        frequency: string | null;
        window: string | null;
        excluded_targets: string | null;
    };
    alerts: {
        recipients: string[];
        channels: string[];
        min_severity: string;
    };
    authorization: {
        authorized: boolean;
        verification_method: string | null;
    };
    technical: Record<string, string | boolean | undefined>;
};

type AssetRow = {
    id: number;
    source: 'manual' | 'repository';
    name: string;
    type: AssetType;
    identifier: string | null;
    status: 'not_monitored' | 'not_tested' | 'needs_attention' | 'clean';
    last_scanned_at: string | null;
    open_findings_count: number;
    findings_url: string | null;
    editable: boolean;
    details: AssetDetails | null;
};

const typeLabel: Record<AssetType, string> = {
    server: 'Server',
    website: 'Website / Web app',
    api: 'API',
    domain: 'Domain',
    repository: 'Code Repository',
};

const typeIcon: Record<AssetType, typeof Globe> = {
    server: Server,
    website: Globe,
    api: Building2,
    domain: Globe,
    repository: GitBranch,
};

const statusLabel: Record<AssetRow['status'], string> = {
    not_monitored: 'Not monitored yet',
    not_tested: 'Not tested',
    needs_attention: 'Needs attention',
    clean: 'Clean',
};

const statusClass: Record<AssetRow['status'], string> = {
    not_monitored: 'text-muted-foreground',
    not_tested: 'text-muted-foreground',
    needs_attention: 'text-yellow-500',
    clean: 'text-emerald-500',
};

const criticalityClass: Record<string, string> = {
    low: 'bg-muted text-muted-foreground',
    medium: 'bg-yellow-500/15 text-yellow-500',
    high: 'bg-orange-500/15 text-orange-500',
    critical: 'bg-red-500/15 text-red-500',
};

type FormState = {
    name: string;
    type: ManualAssetType;
    description: string;
    tags: string;
    business_owner: string;
    technical_owner: string;
    department: string;
    location: string;
    environment: 'production' | 'uat' | 'development' | '';
    criticality: 'low' | 'medium' | 'high' | 'critical' | '';
    data_classification: string;
    internet_facing: boolean;
    scanning_enabled: boolean;
    scan_profile: 'light' | 'standard' | 'deep';
    scan_frequency: string;
    scan_window: string;
    excluded_targets: string;
    alert_recipients: string;
    alert_channels: string[];
    alert_min_severity: 'low' | 'medium' | 'high' | 'critical';
    authorized: boolean;
    verification_method: 'dns_txt' | 'file_upload' | 'agent' | '';
    technical: Record<string, string | boolean | undefined>;
};

const emptyForm: FormState = {
    name: '',
    type: 'website',
    description: '',
    tags: '',
    business_owner: '',
    technical_owner: '',
    department: '',
    location: '',
    environment: '',
    criticality: '',
    data_classification: '',
    internet_facing: false,
    scanning_enabled: false,
    scan_profile: 'standard',
    scan_frequency: '',
    scan_window: '',
    excluded_targets: '',
    alert_recipients: '',
    alert_channels: ['email'],
    alert_min_severity: 'high',
    authorized: false,
    verification_method: '',
    technical: {},
};

type Step = 'basics' | 'technical' | 'scanning';

function technicalField(
    technical: Record<string, string | boolean | undefined>,
    key: string,
): string {
    const value = technical[key];
    return typeof value === 'string' ? value : '';
}

function technicalIdentifier(type: ManualAssetType, technical: Record<string, any>): string {
    switch (type) {
        case 'server':
            return technical.hostname || technical.ip_addresses || '';
        case 'website':
            return technical.url || '';
        case 'api':
            return technical.base_url || '';
        case 'domain':
            return technical.root_domain || '';
        default:
            return '';
    }
}

export default function AssetsIndex({ assets }: { assets: AssetRow[] }) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;

    const [search, setSearch] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editing, setEditing] = useState<AssetRow | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [step, setStep] = useState<Step>('basics');
    const [form, setForm] = useState<FormState>(emptyForm);

    const filtered = useMemo(
        () =>
            assets.filter(
                (asset) =>
                    asset.name.toLowerCase().includes(search.toLowerCase()) ||
                    (asset.identifier ?? '')
                        .toLowerCase()
                        .includes(search.toLowerCase()),
            ),
        [assets, search],
    );

    const resetForm = () => {
        setForm(emptyForm);
        setStep('basics');
    };

    const openAddDialog = () => {
        resetForm();
        setEditing(null);
        setIsAddOpen(true);
    };

    const openEditDialog = (asset: AssetRow) => {
        const details = asset.details;

        setForm({
            name: asset.name,
            type: asset.type as ManualAssetType,
            description: details?.description ?? '',
            tags: (details?.tags ?? []).join(', '),
            business_owner: details?.ownership.business_owner ?? '',
            technical_owner: details?.ownership.technical_owner ?? '',
            department: details?.ownership.department ?? '',
            location: details?.ownership.location ?? '',
            environment: (details?.risk.environment as FormState['environment']) ?? '',
            criticality: (details?.risk.criticality as FormState['criticality']) ?? '',
            data_classification: details?.risk.data_classification ?? '',
            internet_facing: details?.risk.internet_facing ?? false,
            scanning_enabled: details?.scanning.enabled ?? false,
            scan_profile: (details?.scanning.profile as FormState['scan_profile']) ?? 'standard',
            scan_frequency: details?.scanning.frequency ?? '',
            scan_window: details?.scanning.window ?? '',
            excluded_targets: details?.scanning.excluded_targets ?? '',
            alert_recipients: (details?.alerts.recipients ?? []).join(', '),
            alert_channels: details?.alerts.channels ?? ['email'],
            alert_min_severity: (details?.alerts.min_severity as FormState['alert_min_severity']) ?? 'high',
            authorized: details?.authorization.authorized ?? false,
            verification_method: (details?.authorization.verification_method as FormState['verification_method']) ?? '',
            technical: details?.technical ?? {},
        });
        setStep('basics');
        setEditing(asset);
        setIsAddOpen(true);
    };

    const setTechnical = (key: string, value: string | boolean) =>
        setForm((prev) => ({
            ...prev,
            technical: { ...prev.technical, [key]: value },
        }));

    const basicsValid =
        form.name.trim().length > 0 &&
        form.technical_owner.trim().length > 0 &&
        form.environment !== '' &&
        form.criticality !== '';

    const technicalValid =
        technicalIdentifier(form.type, form.technical).trim().length > 0 &&
        form.authorized;

    const goNext = () => {
        if (step === 'basics') {
            if (!basicsValid) {
                toast.error(
                    'Name, technical owner, environment, and criticality are required',
                );
                return;
            }
            setStep('technical');
            return;
        }

        if (step === 'technical') {
            if (technicalIdentifier(form.type, form.technical).trim().length === 0) {
                toast.error(
                    'The main address for this asset type is required',
                );
                return;
            }
            if (!form.authorized) {
                toast.error(
                    "You must confirm you're authorised to scan this asset",
                );
                return;
            }
            setStep('scanning');
        }
    };

    const goBack = () => {
        if (step === 'technical') setStep('basics');
        else if (step === 'scanning') setStep('technical');
    };

    const submit = () => {
        if (!basicsValid || !technicalValid) {
            toast.error('Please complete the required fields');
            return;
        }

        setSubmitting(true);

        const payload = {
            name: form.name,
            type: form.type,
            description: form.description || null,
            tags: form.tags
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean),
            business_owner: form.business_owner || null,
            technical_owner: form.technical_owner,
            department: form.department || null,
            location: form.location || null,
            environment: form.environment,
            criticality: form.criticality,
            data_classification: form.data_classification || null,
            internet_facing: form.internet_facing,
            scanning_enabled: form.scanning_enabled,
            scan_profile: form.scan_profile,
            scan_frequency: form.scan_frequency || null,
            scan_window: form.scan_window || null,
            excluded_targets: form.excluded_targets || null,
            alert_recipients: form.alert_recipients
                .split(',')
                .map((email) => email.trim())
                .filter(Boolean),
            alert_channels: form.alert_channels,
            alert_min_severity: form.alert_min_severity,
            authorized: form.authorized,
            verification_method: form.verification_method || null,
            technical: form.technical,
        };

        const onDone = {
            onSuccess: () => {
                setIsAddOpen(false);
                resetForm();
                setEditing(null);
                toast.success(editing ? 'Asset updated' : 'Asset added');
            },
            onError: (errors: Record<string, string>) =>
                toast.error(
                    Object.values(errors)[0] || 'Could not save this asset',
                ),
            onFinish: () => setSubmitting(false),
        };

        if (editing) {
            router.patch(`${base}/assets/${editing.id}`, payload, onDone);
        } else {
            router.post(`${base}/assets`, payload, onDone);
        }
    };

    const removeAsset = (asset: AssetRow) => {
        if (!confirm(`Remove "${asset.name}" from your assets?`)) {
            return;
        }

        router.delete(`${base}/assets/${asset.id}`, {
            onSuccess: () => toast.success('Asset removed'),
        });
    };

    const toggleAlertChannel = (channel: string) =>
        setForm((prev) => ({
            ...prev,
            alert_channels: prev.alert_channels.includes(channel)
                ? prev.alert_channels.filter((c) => c !== channel)
                : [...prev.alert_channels, channel],
        }));

    return (
        <>
            <Head title="Assets" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Assets
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Everything this project is protecting — servers,
                            websites, APIs, domains, and connected
                            repositories.
                        </p>
                    </div>
                    <Dialog
                        open={isAddOpen}
                        onOpenChange={(open) => {
                            setIsAddOpen(open);
                            if (!open) {
                                setEditing(null);
                                resetForm();
                            }
                        }}
                    >
                        <DialogTrigger asChild>
                            <Button className="gap-2" onClick={openAddDialog}>
                                <Plus className="size-4" />
                                Add asset
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>
                                    {editing ? 'Edit asset' : 'Add asset'}
                                </DialogTitle>
                            </DialogHeader>

                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                {(
                                    [
                                        ['basics', '1. Basics'],
                                        ['technical', '2. Technical'],
                                        ['scanning', '3. Scanning & alerts'],
                                    ] as [Step, string][]
                                ).map(([key, label]) => (
                                    <div
                                        key={key}
                                        className={`rounded-full px-3 py-1 ${
                                            step === key
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted'
                                        }`}
                                    >
                                        {label}
                                    </div>
                                ))}
                            </div>

                            <div className="max-h-[60vh] space-y-4 overflow-y-auto py-2">
                                {step === 'basics' && (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="col-span-2 space-y-1.5">
                                                <Label>Name *</Label>
                                                <Input
                                                    value={form.name}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            name: e.target
                                                                .value,
                                                        })
                                                    }
                                                    placeholder="Marketing website"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Type *</Label>
                                                <Select
                                                    value={form.type}
                                                    onValueChange={(value) =>
                                                        setForm({
                                                            ...form,
                                                            type: value as ManualAssetType,
                                                            technical: {},
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="server">
                                                            Server
                                                        </SelectItem>
                                                        <SelectItem value="website">
                                                            Website / Web app
                                                        </SelectItem>
                                                        <SelectItem value="api">
                                                            API
                                                        </SelectItem>
                                                        <SelectItem value="domain">
                                                            Domain
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Tags</Label>
                                                <Input
                                                    value={form.tags}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            tags: e.target
                                                                .value,
                                                        })
                                                    }
                                                    placeholder="payments, pci"
                                                />
                                            </div>
                                            <div className="col-span-2 space-y-1.5">
                                                <Label>Description</Label>
                                                <textarea
                                                    value={form.description}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            description:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="min-h-16 w-full rounded-lg border border-transparent bg-input/50 px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                                                    placeholder="What this asset is and why it matters"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2 border-t border-border pt-4">
                                            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                                Ownership
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Business owner
                                                    </Label>
                                                    <Input
                                                        value={
                                                            form.business_owner
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                business_owner:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Technical owner *
                                                    </Label>
                                                    <Input
                                                        value={
                                                            form.technical_owner
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                technical_owner:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Department</Label>
                                                    <Input
                                                        value={form.department}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                department:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Location</Label>
                                                    <Input
                                                        value={form.location}
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                location:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 border-t border-border pt-4">
                                            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                                Risk
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Environment *
                                                    </Label>
                                                    <Select
                                                        value={form.environment}
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setForm({
                                                                ...form,
                                                                environment:
                                                                    value as FormState['environment'],
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="production">
                                                                Production
                                                            </SelectItem>
                                                            <SelectItem value="uat">
                                                                UAT
                                                            </SelectItem>
                                                            <SelectItem value="development">
                                                                Development
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Criticality *
                                                    </Label>
                                                    <Select
                                                        value={form.criticality}
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setForm({
                                                                ...form,
                                                                criticality:
                                                                    value as FormState['criticality'],
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="low">
                                                                Low
                                                            </SelectItem>
                                                            <SelectItem value="medium">
                                                                Medium
                                                            </SelectItem>
                                                            <SelectItem value="high">
                                                                High
                                                            </SelectItem>
                                                            <SelectItem value="critical">
                                                                Critical
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Data classification
                                                    </Label>
                                                    <Input
                                                        value={
                                                            form.data_classification
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                data_classification:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="PII, PCI, public..."
                                                    />
                                                </div>
                                                <label className="flex items-center gap-2 pt-6">
                                                    <Checkbox
                                                        checked={
                                                            form.internet_facing
                                                        }
                                                        onCheckedChange={() =>
                                                            setForm({
                                                                ...form,
                                                                internet_facing:
                                                                    !form.internet_facing,
                                                            })
                                                        }
                                                    />
                                                    <span className="text-sm">
                                                        Internet-facing
                                                    </span>
                                                </label>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {step === 'technical' && (
                                    <>
                                        {form.type === 'server' && (
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label>Hostname</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'hostname',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'hostname',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="db-prod-1"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        IP address(es)
                                                    </Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'ip_addresses',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'ip_addresses',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="10.0.0.5"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>OS</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'os',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'os',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Ubuntu"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>OS version</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'os_version',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'os_version',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="24.04"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Open/expected ports
                                                    </Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'ports',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'ports',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="22, 443"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Hosting</Label>
                                                    <Select
                                                        value={
                                                            technicalField(
                                                                form.technical,
                                                                'hosting',
                                                            ) || 'on_prem'
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setTechnical(
                                                                'hosting',
                                                                value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="on_prem">
                                                                On-prem
                                                            </SelectItem>
                                                            <SelectItem value="cloud">
                                                                Cloud
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Agent / agentless
                                                    </Label>
                                                    <Select
                                                        value={
                                                            technicalField(
                                                                form.technical,
                                                                'agent_mode',
                                                            ) || 'agentless'
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setTechnical(
                                                                'agent_mode',
                                                                value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="agentless">
                                                                Agentless
                                                            </SelectItem>
                                                            <SelectItem value="agent">
                                                                Agent
                                                                installed
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {!technicalField(
                                                    form.technical,
                                                    'hostname',
                                                ) &&
                                                    form.internet_facing ===
                                                        false && (
                                                        <p className="col-span-2 text-xs text-muted-foreground">
                                                            A private IP (like
                                                            10.0.0.5) can only
                                                            be verified
                                                            through an
                                                            installed agent.
                                                        </p>
                                                    )}
                                            </div>
                                        )}

                                        {form.type === 'website' && (
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2 space-y-1.5">
                                                    <Label>URL *</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'url',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'url',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="https://example.com"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Tech stack</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'tech_stack',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'tech_stack',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Laravel, React"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Test account
                                                        reference
                                                    </Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'test_account_reference',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'test_account_reference',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Vault entry, ticket link..."
                                                    />
                                                </div>
                                                <label className="col-span-2 flex items-center gap-2">
                                                    <Checkbox
                                                        checked={
                                                            form.technical
                                                                .login_required ===
                                                            true
                                                        }
                                                        onCheckedChange={() =>
                                                            setTechnical(
                                                                'login_required',
                                                                !(form
                                                                    .technical
                                                                    .login_required ===
                                                                    true),
                                                            )
                                                        }
                                                    />
                                                    <span className="text-sm">
                                                        Login required to test
                                                    </span>
                                                </label>
                                            </div>
                                        )}

                                        {form.type === 'api' && (
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2 space-y-1.5">
                                                    <Label>Base URL *</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'base_url',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'base_url',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="https://api.example.com/v1"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Auth method</Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'auth_method',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'auth_method',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="API key, OAuth2, JWT..."
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        OpenAPI/Swagger URL
                                                    </Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'openapi_spec',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'openapi_spec',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="https://api.example.com/openapi.json"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {form.type === 'domain' && (
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2 space-y-1.5">
                                                    <Label>
                                                        Root domain *
                                                    </Label>
                                                    <Input
                                                        value={technicalField(
                                                            form.technical,
                                                            'root_domain',
                                                        )}
                                                        onChange={(e) =>
                                                            setTechnical(
                                                                'root_domain',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="example.com"
                                                    />
                                                </div>
                                                <label className="flex items-center gap-2">
                                                    <Checkbox
                                                        checked={
                                                            form.technical
                                                                .include_subdomains ===
                                                            true
                                                        }
                                                        onCheckedChange={() =>
                                                            setTechnical(
                                                                'include_subdomains',
                                                                !(form
                                                                    .technical
                                                                    .include_subdomains ===
                                                                    true),
                                                            )
                                                        }
                                                    />
                                                    <span className="text-sm">
                                                        Include subdomains
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2">
                                                    <Checkbox
                                                        checked={
                                                            form.technical
                                                                .ssl_expiry_monitoring ===
                                                            true
                                                        }
                                                        onCheckedChange={() =>
                                                            setTechnical(
                                                                'ssl_expiry_monitoring',
                                                                !(form
                                                                    .technical
                                                                    .ssl_expiry_monitoring ===
                                                                    true),
                                                            )
                                                        }
                                                    />
                                                    <span className="text-sm">
                                                        Monitor SSL expiry
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2">
                                                    <Checkbox
                                                        checked={
                                                            form.technical
                                                                .domain_expiry_monitoring ===
                                                            true
                                                        }
                                                        onCheckedChange={() =>
                                                            setTechnical(
                                                                'domain_expiry_monitoring',
                                                                !(form
                                                                    .technical
                                                                    .domain_expiry_monitoring ===
                                                                    true),
                                                            )
                                                        }
                                                    />
                                                    <span className="text-sm">
                                                        Monitor domain expiry
                                                    </span>
                                                </label>
                                            </div>
                                        )}

                                        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                                            <div className="flex items-center gap-2 text-sm font-semibold">
                                                <ShieldAlert className="size-4" />
                                                Authorisation
                                            </div>
                                            <label className="flex items-start gap-2">
                                                <Checkbox
                                                    checked={form.authorized}
                                                    onCheckedChange={() =>
                                                        setForm({
                                                            ...form,
                                                            authorized:
                                                                !form.authorized,
                                                        })
                                                    }
                                                />
                                                <span className="text-sm">
                                                    I'm authorised to scan
                                                    this asset *
                                                </span>
                                            </label>
                                            <div className="space-y-1.5">
                                                <Label>
                                                    Verification method
                                                </Label>
                                                <Select
                                                    value={
                                                        form.verification_method
                                                    }
                                                    onValueChange={(value) =>
                                                        setForm({
                                                            ...form,
                                                            verification_method:
                                                                value as FormState['verification_method'],
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Select..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="dns_txt">
                                                            DNS TXT record
                                                        </SelectItem>
                                                        <SelectItem value="file_upload">
                                                            File upload
                                                        </SelectItem>
                                                        <SelectItem value="agent">
                                                            Installed agent
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Active scans stay disabled
                                                until this is confirmed — this
                                                protects you and your
                                                customers from scanning a
                                                system you don't own.
                                            </p>
                                        </div>
                                    </>
                                )}

                                {step === 'scanning' && (
                                    <>
                                        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                                            <label className="flex items-center gap-2">
                                                <Checkbox
                                                    checked={
                                                        form.scanning_enabled
                                                    }
                                                    disabled={
                                                        !form.authorized
                                                    }
                                                    onCheckedChange={() =>
                                                        setForm({
                                                            ...form,
                                                            scanning_enabled:
                                                                !form.scanning_enabled,
                                                        })
                                                    }
                                                />
                                                <span className="text-sm font-medium">
                                                    Enable scanning
                                                </span>
                                            </label>
                                            {!form.authorized && (
                                                <p className="text-xs text-yellow-500">
                                                    Confirm authorisation on
                                                    the Technical step to
                                                    enable scanning.
                                                </p>
                                            )}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label>Profile</Label>
                                                    <Select
                                                        value={
                                                            form.scan_profile
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setForm({
                                                                ...form,
                                                                scan_profile:
                                                                    value as FormState['scan_profile'],
                                                            })
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="light">
                                                                Light
                                                            </SelectItem>
                                                            <SelectItem value="standard">
                                                                Standard
                                                            </SelectItem>
                                                            <SelectItem value="deep">
                                                                Deep
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Frequency</Label>
                                                    <Input
                                                        value={
                                                            form.scan_frequency
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                scan_frequency:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="Daily, weekly..."
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Scan window</Label>
                                                    <Input
                                                        value={
                                                            form.scan_window
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                scan_window:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="02:00-04:00 UTC"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>
                                                        Excluded paths/ports
                                                    </Label>
                                                    <Input
                                                        value={
                                                            form.excluded_targets
                                                        }
                                                        onChange={(e) =>
                                                            setForm({
                                                                ...form,
                                                                excluded_targets:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="/admin, 3389"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                                            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                                Alerts
                                            </h4>
                                            <div className="space-y-1.5">
                                                <Label>Recipients</Label>
                                                <Input
                                                    value={
                                                        form.alert_recipients
                                                    }
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            alert_recipients:
                                                                e.target
                                                                    .value,
                                                        })
                                                    }
                                                    placeholder="security@example.com, oncall@example.com"
                                                />
                                            </div>
                                            <div className="flex gap-4">
                                                {['email', 'sms', 'webhook'].map(
                                                    (channel) => (
                                                        <label
                                                            key={channel}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Checkbox
                                                                checked={form.alert_channels.includes(
                                                                    channel,
                                                                )}
                                                                onCheckedChange={() =>
                                                                    toggleAlertChannel(
                                                                        channel,
                                                                    )
                                                                }
                                                            />
                                                            <span className="text-sm capitalize">
                                                                {channel}
                                                            </span>
                                                        </label>
                                                    ),
                                                )}
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>
                                                    Minimum severity
                                                </Label>
                                                <Select
                                                    value={
                                                        form.alert_min_severity
                                                    }
                                                    onValueChange={(value) =>
                                                        setForm({
                                                            ...form,
                                                            alert_min_severity:
                                                                value as FormState['alert_min_severity'],
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="low">
                                                            Low
                                                        </SelectItem>
                                                        <SelectItem value="medium">
                                                            Medium
                                                        </SelectItem>
                                                        <SelectItem value="high">
                                                            High
                                                        </SelectItem>
                                                        <SelectItem value="critical">
                                                            Critical
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <DialogFooter className="flex items-center justify-between sm:justify-between">
                                {step !== 'basics' ? (
                                    <Button variant="outline" onClick={goBack}>
                                        Back
                                    </Button>
                                ) : (
                                    <span />
                                )}
                                {step !== 'scanning' ? (
                                    <Button onClick={goNext}>Next</Button>
                                ) : (
                                    <Button
                                        onClick={submit}
                                        disabled={submitting}
                                    >
                                        {editing
                                            ? 'Save changes'
                                            : 'Add asset'}
                                    </Button>
                                )}
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search assets..."
                        className="pl-9"
                    />
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border text-left text-xs text-muted-foreground">
                                <th className="px-4 py-3 font-medium">
                                    Asset
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Type
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Domain / IP
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Criticality
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Findings
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Last scanned
                                </th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        No assets yet. Add a server, website,
                                        API, or domain to start tracking it
                                        here.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((asset) => {
                                const Icon = typeIcon[asset.type];
                                const criticality =
                                    asset.details?.risk.criticality;

                                return (
                                    <tr key={`${asset.source}-${asset.id}`}>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 font-medium text-foreground">
                                                <Icon className="size-4 text-muted-foreground" />
                                                {asset.name}
                                                {asset.source ===
                                                    'repository' && (
                                                    <Badge variant="outline">
                                                        Auto-discovered
                                                    </Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {typeLabel[asset.type]}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {asset.identifier ?? '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {criticality ? (
                                                <Badge
                                                    className={
                                                        criticalityClass[
                                                            criticality
                                                        ] ??
                                                        'bg-muted text-muted-foreground'
                                                    }
                                                >
                                                    {criticality}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center gap-1.5 ${statusClass[asset.status]}`}
                                            >
                                                {asset.status ===
                                                'needs_attention' ? (
                                                    <AlertTriangle className="size-3.5" />
                                                ) : asset.status ===
                                                  'clean' ? (
                                                    <CheckCircle2 className="size-3.5" />
                                                ) : (
                                                    <CircleDashed className="size-3.5" />
                                                )}
                                                {statusLabel[asset.status]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {asset.findings_url ? (
                                                <button
                                                    type="button"
                                                    className={
                                                        asset.open_findings_count >
                                                        0
                                                            ? 'font-medium text-red-500 hover:underline'
                                                            : 'text-muted-foreground hover:underline'
                                                    }
                                                    onClick={() =>
                                                        router.visit(
                                                            `${base}/${asset.findings_url}`,
                                                        )
                                                    }
                                                >
                                                    {asset.open_findings_count}
                                                </button>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {asset.last_scanned_at
                                                ? new Date(
                                                      asset.last_scanned_at,
                                                  ).toLocaleString()
                                                : 'Never'}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {asset.editable && (
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            openEditDialog(
                                                                asset,
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-500 hover:bg-red-500/10"
                                                        onClick={() =>
                                                            removeAsset(asset)
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
