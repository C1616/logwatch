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
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

type AssetType = 'website' | 'application' | 'server' | 'repository';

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
};

const typeLabel: Record<AssetType, string> = {
    website: 'Website',
    application: 'Application',
    server: 'Server',
    repository: 'Code Repository',
};

const typeIcon: Record<AssetType, typeof Globe> = {
    website: Globe,
    application: Building2,
    server: Server,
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

export default function AssetsIndex({ assets }: { assets: AssetRow[] }) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;

    const [search, setSearch] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editing, setEditing] = useState<AssetRow | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        name: '',
        type: 'website' as 'website' | 'application' | 'server',
        identifier: '',
    });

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

    const resetForm = () =>
        setForm({ name: '', type: 'website', identifier: '' });

    const openAddDialog = () => {
        resetForm();
        setEditing(null);
        setIsAddOpen(true);
    };

    const openEditDialog = (asset: AssetRow) => {
        setForm({
            name: asset.name,
            type: asset.type as 'website' | 'application' | 'server',
            identifier: asset.identifier ?? '',
        });
        setEditing(asset);
        setIsAddOpen(true);
    };

    const submit = () => {
        if (!form.name.trim() || !form.identifier.trim()) {
            toast.error('Name and domain/IP are required');
            return;
        }

        setSubmitting(true);

        const onDone = {
            onSuccess: () => {
                setIsAddOpen(false);
                resetForm();
                setEditing(null);
                toast.success(
                    editing ? 'Asset updated' : 'Asset added',
                );
            },
            onError: () => toast.error('Could not save this asset'),
            onFinish: () => setSubmitting(false),
        };

        if (editing) {
            router.patch(`${base}/assets/${editing.id}`, form, onDone);
        } else {
            router.post(`${base}/assets`, form, onDone);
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
                            Everything this project is protecting — websites,
                            applications, servers, and connected repositories.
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
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {editing ? 'Edit asset' : 'Add asset'}
                                </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label>Name</Label>
                                    <Input
                                        value={form.name}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Marketing website"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Type</Label>
                                    <Select
                                        value={form.type}
                                        onValueChange={(value) =>
                                            setForm({
                                                ...form,
                                                type: value as typeof form.type,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="website">
                                                Website
                                            </SelectItem>
                                            <SelectItem value="application">
                                                Application
                                            </SelectItem>
                                            <SelectItem value="server">
                                                Server
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Domain / IP / URL</Label>
                                    <Input
                                        value={form.identifier}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                identifier: e.target.value,
                                            })
                                        }
                                        placeholder="example.com or 10.0.0.5"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={submit}
                                    disabled={submitting}
                                >
                                    {editing ? 'Save changes' : 'Add asset'}
                                </Button>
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
                                        colSpan={7}
                                        className="px-4 py-10 text-center text-muted-foreground"
                                    >
                                        No assets yet. Add a website, server,
                                        or application to start tracking it
                                        here.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((asset) => {
                                const Icon = typeIcon[asset.type];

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
