import {
    Check,
    Copy,
    ExternalLink,
    GitPullRequest,
    Loader2,
    RotateCcw,
    Wand2,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Finding = {
    severity?: string;
    title: string;
    detail?: string | null;
    evidence?: string | null;
    remediation?: string | null;
    file?: string | null;
    line?: number | null;
};

function xsrfToken(): string {
    return decodeURIComponent(
        document.cookie
            .split('; ')
            .find((row) => row.startsWith('XSRF-TOKEN='))
            ?.split('=')[1] || '',
    );
}

function postJson(
    url: string,
    finding: Finding,
    extra: Record<string, unknown> = {},
) {
    return fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': xsrfToken(),
        },
        body: JSON.stringify({
            file: finding.file,
            line: finding.line,
            severity: finding.severity,
            title: finding.title,
            detail: finding.detail,
            evidence: finding.evidence,
            remediation: finding.remediation,
            ...extra,
        }),
    }).then(async (res) => await res.json());
}

/**
 * Drafts an AI-corrected copy of the finding's file and lets the requester
 * edit it before anything is written. "Open PR" then commits exactly what is
 * in the editor to a new branch and opens a pull/merge request. That is the
 * only place Logwatch writes to a repository, and it needs the repository's
 * auto-patch opt-in.
 */
export function PatchButton({
    base,
    repositoryId,
    finding,
    autoPatchEnabled,
}: {
    base: string;
    repositoryId: number;
    finding: Finding;
    autoPatchEnabled?: boolean;
}) {
    const [loading, setLoading] = useState(false);
    const [original, setOriginal] = useState<string | null>(null);
    const [draft, setDraft] = useState<string | null>(null);
    const [showOriginal, setShowOriginal] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const [applying, setApplying] = useState(false);
    const [prUrl, setPrUrl] = useState<string | null>(null);
    const [applyError, setApplyError] = useState<string | null>(null);

    if (!finding.file) {
        return null;
    }

    const requestDraft = () => {
        setLoading(true);
        setError(null);

        postJson(`${base}/repositories/${repositoryId}/draft-fix`, finding)
            .then((json) => {
                setOriginal(json.original ?? null);
                setDraft(json.content ?? null);
                setError(json.error ?? null);
            })
            .catch(() => setError('Could not reach the server.'))
            .finally(() => setLoading(false));
    };

    const openPullRequest = () => {
        if (!draft?.trim()) {
            return;
        }

        setApplying(true);
        setApplyError(null);

        postJson(`${base}/repositories/${repositoryId}/apply-patch`, finding, {
            content: draft,
        })
            .then((json) => {
                setPrUrl(json.url ?? null);
                setApplyError(
                    json.error ?? json.message ?? 'Could not open the PR.',
                );
            })
            .catch(() => setApplyError('Could not reach the server.'))
            .finally(() => setApplying(false));
    };

    const copyDraft = () => {
        if (!draft) {
            return;
        }

        navigator.clipboard.writeText(draft).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    if (prUrl) {
        return (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                <GitPullRequest className="size-3.5" />
                Fix opened as a pull request:{' '}
                <a
                    href={prUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                >
                    review it
                    <ExternalLink className="size-3" />
                </a>
            </p>
        );
    }

    if (draft !== null) {
        const changed = draft !== original;

        return (
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-foreground">
                        Proposed fix for {finding.file}
                    </p>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1.5 text-xs"
                            onClick={() => setShowOriginal((shown) => !shown)}
                        >
                            {showOriginal ? 'Hide original' : 'Show original'}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1.5 text-xs"
                            onClick={copyDraft}
                        >
                            {copied ? (
                                <Check className="size-3.5" />
                            ) : (
                                <Copy className="size-3.5" />
                            )}
                            {copied ? 'Copied' : 'Copy'}
                        </Button>
                    </div>
                </div>

                {showOriginal && (
                    <pre className="max-h-48 overflow-auto rounded-lg bg-muted p-2 text-xs">
                        {original}
                    </pre>
                )}

                <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    spellCheck={false}
                    rows={14}
                    className="max-h-96 min-h-40 w-full resize-y rounded-lg border border-border bg-muted p-2 font-mono text-xs focus:ring-1 focus:ring-ring focus:outline-none"
                />

                <p className="text-xs text-muted-foreground">
                    Edit the file above as needed. It's AI-generated and not
                    verified against your build or tests, so review it before
                    opening the PR.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                    {autoPatchEnabled ? (
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            disabled={applying || !draft.trim() || !changed}
                            onClick={openPullRequest}
                        >
                            {applying ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <GitPullRequest className="size-3.5" />
                            )}
                            Open PR with this file
                        </Button>
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            Turn on Auto-patch for this repository to open a PR
                            from here.
                        </p>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5 text-xs"
                        onClick={() => setDraft(original)}
                        disabled={!changed}
                    >
                        <RotateCcw className="size-3.5" />
                        Reset
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs"
                        onClick={() => {
                            setDraft(null);
                            setOriginal(null);
                            setApplyError(null);
                        }}
                    >
                        Discard
                    </Button>
                </div>
                {applyError && (
                    <p className="text-xs text-red-500">{applyError}</p>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Button
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={loading}
                onClick={requestDraft}
            >
                {loading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                ) : (
                    <Wand2 className="size-3.5" />
                )}
                Suggest Patch
            </Button>
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}
