import { Head, usePage } from '@inertiajs/react';
import { ShieldCheck, ShieldAlert, ShieldQuestion, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

type CodeScan = {
    id: number;
    status: 'passed' | 'failed' | 'error';
    exit_code: number | null;
    scanner: string;
    scanner_version: string | null;
    critical_count: number | null;
    high_count: number | null;
    medium_count: number | null;
    low_count: number | null;
    raw_output: string;
    duration_ms: number | null;
    created_at: string;
};

const statusMeta = {
    passed: {
        label: 'Passed',
        icon: ShieldCheck,
        badge: 'border-emerald-500 bg-emerald-500/10 text-emerald-500',
    },
    failed: {
        label: 'Findings',
        icon: ShieldAlert,
        badge: 'border-orange-500 bg-orange-500/10 text-orange-500',
    },
    error: {
        label: 'Error',
        icon: ShieldQuestion,
        badge: 'border-red-500 bg-red-500/10 text-red-500',
    },
};

export default function CodeScanShow({ scan }: { scan: CodeScan }) {
    const { props }: any = usePage();
    const currentProject = props.current_project || props.currentProject;
    const meta = statusMeta[scan.status];
    const Icon = meta.icon;

    return (
        <>
            <Head title={`Scan #${scan.id} - ${currentProject?.name}`} />

            <div className="animate-in space-y-8 duration-700 fade-in">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-lg ring-1 ring-primary/20">
                        <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-black tracking-tight text-foreground">
                                Scan #{scan.id}
                            </h1>
                            <Badge
                                variant="outline"
                                className={`h-5 px-1.5 text-[9px] font-black tracking-widest uppercase ${meta.badge}`}
                            >
                                {meta.label}
                            </Badge>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                            <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(scan.created_at).toLocaleString()}
                            </span>
                            {scan.scanner_version && (
                                <>
                                    <span>•</span>
                                    <span>
                                        {scan.scanner} v{scan.scanner_version}
                                    </span>
                                </>
                            )}
                            {scan.duration_ms !== null && (
                                <>
                                    <span>•</span>
                                    <span>
                                        {(scan.duration_ms / 1000).toFixed(1)}
                                        s
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {scan.critical_count !== null && (
                    <div className="grid grid-cols-4 gap-4">
                        {[
                            {
                                label: 'Critical',
                                value: scan.critical_count,
                                color: 'text-red-500',
                            },
                            {
                                label: 'High',
                                value: scan.high_count,
                                color: 'text-orange-500',
                            },
                            {
                                label: 'Medium',
                                value: scan.medium_count,
                                color: 'text-yellow-500',
                            },
                            {
                                label: 'Low',
                                value: scan.low_count,
                                color: 'text-blue-500',
                            },
                        ].map((item) => (
                            <Card
                                key={item.label}
                                className="border-border bg-card p-4 text-center shadow-sm"
                            >
                                <div
                                    className={`text-2xl font-black ${item.color}`}
                                >
                                    {item.value ?? 0}
                                </div>
                                <div className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">
                                    {item.label}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                <Card className="overflow-hidden border-border bg-card shadow-2xl">
                    <div className="border-b border-border/50 px-6 py-4 text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                        Raw Output
                    </div>
                    <CardContent className="p-0">
                        <pre className="max-h-[600px] overflow-auto bg-black/20 p-6 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground/90">
                            {scan.raw_output}
                        </pre>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CodeScanShow.layout = (page: any) => (
    <AppLayout
        children={page}
        breadcrumbs={[
            { title: 'Code Scans', href: '#' },
            { title: 'Scan Details', href: '#' },
        ]}
    />
);
