import { Card } from '@/components/ui/card';

export type SecurityMetricsData = {
    security_score: number;
    open_issues: number;
    issues_found: number;
    fix_rate: number;
    prs_reviewed: number;
    pentests: number;
    has_data: boolean;
};

export function SecurityMetrics({
    security,
}: {
    security?: SecurityMetricsData;
}) {
    if (!security) {
        return null;
    }

    const tiles = [
        {
            label: 'Security Score',
            value: security.has_data ? `${security.security_score}` : '—',
        },
        {
            label: 'Open Issues',
            value: security.has_data ? security.open_issues : '—',
        },
        {
            label: 'Issues Found',
            value: security.has_data ? security.issues_found : '—',
        },
        {
            label: 'Fix Rate',
            value: security.has_data ? `${security.fix_rate}%` : '—',
        },
        {
            label: 'PRs Reviewed',
            value: security.has_data ? security.prs_reviewed : '—',
        },
        {
            label: 'Pentests',
            value: security.has_data ? security.pentests : '—',
        },
    ];

    return (
        <Card className="border-border bg-card p-6 shadow-2xl">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
                {tiles.map((tile) => (
                    <div key={tile.label}>
                        <p className="text-2xl font-bold text-foreground">
                            {tile.value}
                        </p>
                        <p className="mt-1 text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                            {tile.label}
                        </p>
                    </div>
                ))}
            </div>
            {!security.has_data && (
                <p className="mt-4 text-xs text-muted-foreground">
                    Your security metrics appear here after your first pentest
                    or PR security review.
                </p>
            )}
        </Card>
    );
}
