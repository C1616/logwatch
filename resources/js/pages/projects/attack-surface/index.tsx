import { Head, router, usePage } from '@inertiajs/react';
import { Loader2, Radar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Subdomain = {
    name: string;
    resolves: boolean;
    ips: string[];
};

type Scan = {
    status: 'queued' | 'running' | 'completed' | 'failed';
    domain: string | null;
    subdomains_count: number;
    live_subdomains_count: number;
    subdomains: Subdomain[];
    error: string | null;
    scanned_at: string;
};

export default function AttackSurfaceIndex({
    scan,
    domain,
}: {
    scan: Scan | null;
    domain: string | null;
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;
    const pageErrors = props.errors ?? {};

    const [domainInput, setDomainInput] = useState(domain ?? '');
    const [submitting, setSubmitting] = useState(false);

    const scanning = scan?.status === 'queued' || scan?.status === 'running';

    useEffect(() => {
        if (!scanning) {
            return;
        }

        const timer = setInterval(
            () => router.reload({ only: ['scan'] }),
            4000,
        );

        return () => clearInterval(timer);
    }, [scanning]);

    const startScan = () => {
        if (!domainInput.trim()) {
            return;
        }

        setSubmitting(true);
        router.post(
            `${base}/attack-surface`,
            { domain: domainInput.trim() },
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Attack surface scan started'),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <>
            <Head title="Attack Surface" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Attack Surface
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Passive subdomain discovery via certificate transparency
                        logs and DNS resolution — no port scanning or active
                        probing of the target.
                    </p>
                </div>

                {pageErrors.scan && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                        {pageErrors.scan}
                    </div>
                )}

                <div className="flex max-w-md gap-2">
                    <Input
                        value={domainInput}
                        onChange={(e) => setDomainInput(e.target.value)}
                        placeholder="example.com"
                    />
                    <Button
                        onClick={startScan}
                        disabled={submitting || scanning}
                        className="gap-2 whitespace-nowrap"
                    >
                        {(submitting || scanning) && (
                            <Loader2 className="size-4 animate-spin" />
                        )}
                        Scan
                    </Button>
                </div>

                <div className="overflow-hidden rounded-lg border border-border">
                    {!scan ? (
                        <div className="flex flex-col items-center gap-2 p-12 text-center text-sm text-muted-foreground">
                            <Radar className="size-6" />
                            Enter a domain above and run a scan to discover its
                            subdomains.
                        </div>
                    ) : scanning ? (
                        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            Scanning {scan.domain}…
                        </div>
                    ) : scan.status === 'failed' ? (
                        <div className="p-6 text-center text-sm text-red-500">
                            {scan.error ?? 'The scan failed.'}
                        </div>
                    ) : scan.subdomains.length === 0 ? (
                        <div className="p-12 text-center text-sm text-muted-foreground">
                            No subdomains found for {scan.domain}.
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-wrap gap-4 border-b border-border px-4 py-3 text-xs text-muted-foreground">
                                <span>
                                    {scan.subdomains_count} subdomain
                                    {scan.subdomains_count === 1
                                        ? ''
                                        : 's'}{' '}
                                    found
                                </span>
                                <span>
                                    {scan.live_subdomains_count} resolving
                                </span>
                                <span>
                                    Last scanned{' '}
                                    {new Date(scan.scanned_at).toLocaleString()}
                                </span>
                            </div>
                            <ul className="divide-y divide-border">
                                {scan.subdomains.map((sub) => (
                                    <li
                                        key={sub.name}
                                        className="flex items-center justify-between gap-3 px-4 py-3"
                                    >
                                        <span className="font-mono text-sm text-foreground">
                                            {sub.name}
                                        </span>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            {sub.ips.length > 0 && (
                                                <span>
                                                    {sub.ips.join(', ')}
                                                </span>
                                            )}
                                            <Badge
                                                variant={
                                                    sub.resolves
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                            >
                                                {sub.resolves
                                                    ? 'Resolves'
                                                    : 'No DNS record'}
                                            </Badge>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
