import { Head, router, usePage } from '@inertiajs/react';
import {
    Check,
    Cloud,
    Database,
    Loader2,
    Rocket,
    Server,
    Triangle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Provider = {
    key: string;
    name: string;
    available: boolean;
    connected: boolean;
    tool_count: number | null;
};

const icons: Record<string, typeof Cloud> = {
    aws: Server,
    vercel: Triangle,
    supabase: Database,
    cloudflare: Cloud,
    google_cloud: Cloud,
    railway: Rocket,
};

export default function InfrastructureIndex({
    providers,
}: {
    providers: Provider[];
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;
    const pageErrors = props.errors ?? {};

    const [connecting, setConnecting] = useState<Provider | null>(null);
    const [apiToken, setApiToken] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const openConnect = (provider: Provider) => {
        setApiToken('');
        setConnecting(provider);
    };

    const submitConnect = () => {
        if (!connecting || !apiToken.trim()) {
            return;
        }

        setSubmitting(true);
        router.post(
            `${base}/infrastructure/${connecting.key}`,
            { api_token: apiToken.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(`Connected to ${connecting.name}`);
                    setConnecting(null);
                },
                onError: () => toast.error('Could not connect'),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const disconnect = (provider: Provider) => {
        if (!confirm(`Disconnect ${provider.name}?`)) {
            return;
        }

        router.delete(`${base}/infrastructure/${provider.key}`, {
            preserveScroll: true,
            onSuccess: () => toast.success(`${provider.name} disconnected`),
        });
    };

    return (
        <>
            <Head title="Infrastructure" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Infrastructure
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Cloud accounts, hosting and databases, connected
                            over MCP so a pentest can read how your app is
                            deployed.
                        </p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-border">
                    <ul className="divide-y divide-border">
                        {providers.map((provider) => {
                            const Icon = icons[provider.key] ?? Cloud;

                            return (
                                <li
                                    key={provider.key}
                                    className="flex items-center justify-between gap-4 px-4 py-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon className="size-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm font-medium text-foreground">
                                                {provider.name}
                                            </p>
                                            {provider.connected && (
                                                <p className="text-xs text-muted-foreground">
                                                    {provider.tool_count} tools
                                                    available over MCP
                                                </p>
                                            )}
                                            {!provider.available && (
                                                <p className="text-xs text-muted-foreground">
                                                    Coming soon
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {provider.connected ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-1.5"
                                            onClick={() => disconnect(provider)}
                                        >
                                            <Check className="size-3.5 text-emerald-500" />
                                            Connected
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={!provider.available}
                                            onClick={() =>
                                                openConnect(provider)
                                            }
                                        >
                                            Connect
                                        </Button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <p className="text-xs text-muted-foreground">
                    Only Cloudflare is wired up right now — it has a documented,
                    token-authenticated hosted MCP server. The others need
                    either an OAuth flow or a locally-run MCP server this
                    hosting can&apos;t support yet.
                </p>
            </div>

            <Dialog
                open={connecting !== null}
                onOpenChange={(open) => !open && setConnecting(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Connect {connecting?.name}</DialogTitle>
                        <DialogDescription>
                            Paste an API token scoped to what you want Logwatch to
                            be able to read. This calls{' '}
                            <code>mcp.cloudflare.com</code> directly to verify
                            it works before saving anything.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2 py-2">
                        <Label htmlFor="mcp_api_token">API Token</Label>
                        <Input
                            id="mcp_api_token"
                            type="password"
                            value={apiToken}
                            onChange={(e) => setApiToken(e.target.value)}
                            placeholder="Cloudflare API token"
                        />
                        {pageErrors.api_token && (
                            <p className="text-xs text-red-500">
                                {pageErrors.api_token}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setConnecting(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            disabled={!apiToken.trim() || submitting}
                            onClick={submitConnect}
                        >
                            {submitting && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            Connect
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
