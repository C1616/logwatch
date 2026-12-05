import { router } from '@inertiajs/react';
import {
    ArrowUp,
    Cloud,
    Code2,
    Globe,
    Network,
    Radar,
    ScrollText,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Category =
    | 'web'
    | 'code'
    | 'cloud'
    | 'recon'
    | 'network'
    | 'threat_intel'
    | 'compliance';

type Suggestion = {
    title: string;
    prompt: string;
    /**
     * Suggestions with a real automated check behind them navigate straight
     * to it. Everything else opens AI Chat with the prompt pre-filled —
     * Logwatch never pretends to have run a scan it didn't actually run.
     */
    href?: string;
};

const categories: { key: Category; label: string; icon: typeof Globe }[] = [
    { key: 'web', label: 'Web', icon: Globe },
    { key: 'code', label: 'Code', icon: Code2 },
    { key: 'cloud', label: 'Cloud', icon: Cloud },
    { key: 'recon', label: 'Recon', icon: Radar },
    { key: 'network', label: 'Network', icon: Network },
    { key: 'threat_intel', label: 'Threat Intel', icon: ShieldAlert },
    { key: 'compliance', label: 'Compliance', icon: ScrollText },
];

const suggestions: Record<Category, Suggestion[]> = {
    web: [
        {
            title: 'Test API authorization',
            prompt: 'Check my API endpoints for broken access control and privilege escalation.',
            href: 'pentest',
        },
        {
            title: 'Detect SSRF vectors',
            prompt: 'Find server-side request forgery paths that could reach internal services.',
            href: 'pentest',
        },
        {
            title: 'Analyze OAuth flows',
            prompt: 'Evaluate the token handling and redirect validation in my OAuth setup.',
        },
        {
            title: 'Audit business logic',
            prompt: 'Look for logic flaws in my app: race conditions, state manipulation, bypasses.',
        },
    ],
    code: [
        {
            title: 'Audit supply chain',
            prompt: 'Review my lockfiles for malicious packages, typosquats, and compromised dependencies.',
            href: 'repositories',
        },
        {
            title: 'Find unsafe patterns',
            prompt: 'Spot dangerous deserialization, insecure randomness, and weak crypto in my code.',
            href: 'repositories',
        },
        {
            title: 'Check secret history',
            prompt: 'Look for credentials that were committed and later removed from git history.',
            href: 'repositories',
        },
        {
            title: 'Evaluate error handling',
            prompt: 'Check my code for verbose stack traces, unhandled exceptions, and info leakage.',
        },
    ],
    cloud: [
        {
            title: 'Audit IAM policies',
            prompt: 'Find over-permissive roles, stale keys, and privilege escalation paths in my cloud account.',
        },
        {
            title: 'Check storage exposure',
            prompt: 'How would I detect publicly accessible buckets and unprotected file shares?',
        },
        {
            title: 'Review serverless configs',
            prompt: 'What risky defaults should I check in my Lambda and Cloud Function settings?',
        },
        {
            title: 'Detect misconfigurations',
            prompt: 'What overly permissive resources should I look for across compute, databases, and networking?',
        },
    ],
    recon: [
        {
            title: 'Discover subdomains',
            prompt: 'Enumerate subdomains and related assets for my target domain.',
            href: 'attack-surface',
        },
        {
            title: 'Map attack surface',
            prompt: 'Build a full picture of my external-facing assets, APIs, and entry points.',
            href: 'attack-surface',
        },
        {
            title: 'Gather OSINT',
            prompt: 'What publicly available intel — emails, org structure, exposed documents — should I check for?',
        },
        {
            title: 'Fingerprint tech stacks',
            prompt: 'How do I identify the frameworks, CDNs, and third-party services behind my targets?',
        },
    ],
    network: [
        {
            title: 'Assess TLS setup',
            prompt: 'Evaluate my certificate chains, cipher suites, and protocol versions.',
            href: 'pentest',
        },
        {
            title: 'Discover live hosts',
            prompt: 'How would I map the active devices, services, and OS fingerprints across my network?',
        },
        {
            title: 'Test segmentation',
            prompt: 'How do I verify that trust boundaries between my zones and VLANs are properly enforced?',
        },
        {
            title: 'Audit firewall rules',
            prompt: 'What should I review in my ingress and egress policies for overly permissive or stale rules?',
        },
    ],
    threat_intel: [
        {
            title: 'Monitor breach exposure',
            prompt: 'How would I check if my domains, emails, or credentials have surfaced in known breaches?',
        },
        {
            title: 'Research a CVE',
            prompt: "Break down the impact, affected versions, and remediation steps for a CVE I'll paste in.",
        },
        {
            title: 'Profile threat actors',
            prompt: 'What adversary tactics and techniques typically target a stack like mine?',
        },
        {
            title: 'Track exploited CVEs',
            prompt: 'What actively weaponized vulnerabilities are relevant to my stack?',
        },
    ],
    compliance: [
        {
            title: 'Map to frameworks',
            prompt: 'How does my current security posture line up against SOC 2, ISO 27001, or PCI DSS?',
        },
        {
            title: 'Assess risk posture',
            prompt: 'Help me score and prioritize my risks by impact and likelihood.',
        },
        {
            title: 'Review vendor security',
            prompt: 'What should I look for when validating a vendor’s security and compliance documentation?',
        },
        {
            title: 'Prepare for an audit',
            prompt: 'What evidence and reports should I gather ahead of a security audit?',
        },
    ],
};

/**
 * The chat's opening screen: "what do you want to secure today?" A few
 * suggestions map to a real, already-built automated check and jump
 * straight to it; everything else — including anything typed free-form —
 * is sent as a message in this chat, since there's no autonomous agent
 * behind it that could actually go run an arbitrary task across every one
 * of these categories.
 */
export function SecureLauncher({
    base,
    onSend,
    sending,
}: {
    base: string;
    onSend: (message: string) => void;
    sending: boolean;
}) {
    const [category, setCategory] = useState<Category>('web');
    const [query, setQuery] = useState('');

    const goToChat = (prompt: string) => {
        if (!prompt.trim() || sending) {
            return;
        }

        onSend(prompt);
    };

    const runSuggestion = (suggestion: Suggestion) => {
        if (suggestion.href) {
            router.visit(`${base}/${suggestion.href}`);

            return;
        }

        goToChat(suggestion.prompt);
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    What do you want to secure today?
                </h1>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    goToChat(query);
                }}
                className="mx-auto max-w-2xl space-y-2"
            >
                <div className="flex items-end gap-2 rounded-lg border border-border bg-card p-3 shadow-sm">
                    <textarea
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                goToChat(query);
                            }
                        }}
                        placeholder="Check my API endpoints for broken access control and privilege escalation…"
                        rows={1}
                        className="min-h-[28px] flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="size-8 shrink-0 rounded-lg"
                        disabled={!query.trim() || sending}
                    >
                        <ArrowUp className="size-4" />
                    </Button>
                </div>
                <p className="text-center text-xs text-muted-foreground">
                    Answers are grounded in this project&apos;s real scan
                    findings.
                </p>
            </form>

            <div className="flex flex-wrap justify-center gap-2">
                {categories.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setCategory(key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            category === key
                                ? 'border-foreground bg-foreground text-background'
                                : 'border-border text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Icon className="size-3.5" />
                        {label}
                    </button>
                ))}
            </div>

            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions[category].map((suggestion) => (
                    <button
                        key={suggestion.title}
                        type="button"
                        onClick={() => runSuggestion(suggestion)}
                        className="rounded-lg border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-foreground/30"
                    >
                        <p className="text-sm font-semibold text-foreground">
                            {suggestion.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {suggestion.prompt}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    );
}
