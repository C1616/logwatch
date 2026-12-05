import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    Check,
    Copy,
    Link2,
    Loader2,
    Plus,
    Sparkles,
    ThumbsUp,
    User,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { SecureLauncher } from '@/components/secure-launcher';
import { Button } from '@/components/ui/button';

type Message = {
    id: number;
    role: 'user' | 'assistant';
    content: string;
    created_at: string;
};

const quickPrompts = [
    "Summarise today's risks",
    'Show vulnerable services',
    'Draft remediation plan',
];

function AssistantBody({ content }: { content: string }) {
    const paragraphs = content
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
    const hasHeadline = paragraphs.length > 1 && paragraphs[0].length <= 120;

    return (
        <div className="space-y-2 text-sm">
            {paragraphs.map((paragraph, index) => (
                <p
                    key={index}
                    className={
                        hasHeadline && index === 0
                            ? 'font-semibold whitespace-pre-wrap text-foreground'
                            : 'whitespace-pre-wrap text-muted-foreground'
                    }
                >
                    {paragraph}
                </p>
            ))}
        </div>
    );
}

export default function ChatIndex({
    messages,
    aiConfigured,
    ticketIntegration,
}: {
    messages: Message[];
    aiConfigured: boolean;
    ticketIntegration: string | null;
}) {
    const { props }: any = usePage();
    const teamSlug = props.currentTeam?.slug || '';
    const projectSlug = props.currentProject?.slug || '';
    const base = `/${teamSlug}/${projectSlug}`;
    const pageErrors = props.errors ?? {};

    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [pending, setPending] = useState<string | null>(null);
    const [helpful, setHelpful] = useState<number[]>([]);
    const [ticketing, setTicketing] = useState<number | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: 'end' });
    }, [messages.length, pending]);

    const sendMessage = (message: string) => {
        if (!message.trim() || sending) {
            return;
        }

        setSending(true);
        setPending(message.trim());
        setInput('');
        router.post(
            `${base}/chat`,
            { message: message.trim() },
            {
                preserveScroll: true,
                onError: () => toast.error('Could not send message'),
                onFinish: () => {
                    setSending(false);
                    setPending(null);
                },
            },
        );
    };

    const send = (e: FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const newChat = () => {
        if (!confirm('Start a new chat? This clears the current history.')) {
            return;
        }

        router.delete(`${base}/chat`, {
            onSuccess: () => toast.success('Started a new chat'),
        });
    };

    const copyMessage = async (content: string) => {
        try {
            await navigator.clipboard.writeText(content);
            toast.success('Copied to clipboard');
        } catch {
            toast.error('Could not copy');
        }
    };

    const toggleHelpful = (id: number) => {
        setHelpful((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    const createTicket = (id: number) => {
        setTicketing(id);
        router.post(
            `${base}/chat/${id}/ticket`,
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(
                        `Ticket created in ${ticketIntegration === 'linear' ? 'Linear' : 'Jira'}`,
                    ),
                onError: (errors) =>
                    toast.error(errors.ticket ?? 'Could not create the ticket'),
                onFinish: () => setTicketing(null),
            },
        );
    };

    // A fresh chat opens on the "What do you want to secure today?"
    // launcher; once there's a conversation it becomes a normal chat.
    const showLauncher = aiConfigured && messages.length === 0 && !pending;
    const ticketLabel = ticketIntegration === 'linear' ? 'Linear' : 'Jira';

    return (
        <>
            <Head title="AI Chat" />

            {showLauncher ? (
                <div className="py-8">
                    {pageErrors.message && (
                        <p className="mb-4 text-center text-sm text-red-500">
                            {pageErrors.message}
                        </p>
                    )}
                    <SecureLauncher
                        base={base}
                        onSend={sendMessage}
                        sending={sending}
                    />
                </div>
            ) : (
                <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h1 className="text-lg font-semibold tracking-tight text-foreground">
                                Security investigation
                            </h1>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Ask about findings, pull evidence, and turn risk
                                into action.
                            </p>
                        </div>
                        {aiConfigured && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="gap-1.5 rounded-lg text-xs"
                                onClick={newChat}
                            >
                                <Plus className="size-3.5" />
                                New chat
                            </Button>
                        )}
                    </div>

                    {!aiConfigured ? (
                        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-border p-12 text-center text-sm text-muted-foreground">
                            <Sparkles className="size-6" />
                            Configure an AI provider in Settings to start
                            chatting.
                        </div>
                    ) : (
                        <>
                            <div className="mt-6 flex-1 space-y-5 overflow-y-auto pr-1">
                                {messages.map((message) =>
                                    message.role === 'user' ? (
                                        <div
                                            key={message.id}
                                            className="flex items-center gap-3"
                                        >
                                            <div className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground">
                                                <User className="size-4" />
                                            </div>
                                            <p className="text-sm font-semibold whitespace-pre-wrap text-foreground">
                                                {message.content}
                                            </p>
                                        </div>
                                    ) : (
                                        <div
                                            key={message.id}
                                            className="flex items-start gap-3"
                                        >
                                            <div className="mt-1 size-6 shrink-0 rounded-md bg-muted" />
                                            <div className="min-w-0 flex-1 space-y-2">
                                                <div className="rounded-xl border border-border bg-card p-4">
                                                    <AssistantBody
                                                        content={
                                                            message.content
                                                        }
                                                    />
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 gap-1.5 rounded-lg px-2.5 text-[11px]"
                                                        onClick={() =>
                                                            copyMessage(
                                                                message.content,
                                                            )
                                                        }
                                                    >
                                                        <Copy className="size-3" />
                                                        Copy
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 gap-1.5 rounded-lg px-2.5 text-[11px]"
                                                        onClick={() =>
                                                            toggleHelpful(
                                                                message.id,
                                                            )
                                                        }
                                                    >
                                                        {helpful.includes(
                                                            message.id,
                                                        ) ? (
                                                            <Check className="size-3" />
                                                        ) : (
                                                            <ThumbsUp className="size-3" />
                                                        )}
                                                        Helpful
                                                    </Button>
                                                    {ticketIntegration && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-7 gap-1.5 rounded-lg px-2.5 text-[11px]"
                                                            disabled={
                                                                ticketing ===
                                                                message.id
                                                            }
                                                            onClick={() =>
                                                                createTicket(
                                                                    message.id,
                                                                )
                                                            }
                                                        >
                                                            {ticketing ===
                                                            message.id ? (
                                                                <Loader2 className="size-3 animate-spin" />
                                                            ) : (
                                                                <Link2 className="size-3" />
                                                            )}
                                                            Create {ticketLabel}
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ),
                                )}

                                {pending && (
                                    <>
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground">
                                                <User className="size-4" />
                                            </div>
                                            <p className="text-sm font-semibold whitespace-pre-wrap text-foreground">
                                                {pending}
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="mt-1 size-6 shrink-0 rounded-md bg-muted" />
                                            <div className="flex-1 rounded-xl border border-border bg-card p-4">
                                                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <Loader2 className="size-3.5 animate-spin" />
                                                    Investigating…
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                                <div ref={bottomRef} />
                            </div>

                            <div className="mt-4 space-y-3 border-t border-border pt-4">
                                {pageErrors.message && (
                                    <p className="text-xs text-red-500">
                                        {pageErrors.message}
                                    </p>
                                )}

                                <form
                                    onSubmit={send}
                                    className="flex items-end gap-2 rounded-xl border border-border bg-card px-3 py-2"
                                >
                                    <textarea
                                        value={input}
                                        onChange={(e) =>
                                            setInput(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' &&
                                                !e.shiftKey
                                            ) {
                                                e.preventDefault();
                                                send(e);
                                            }
                                        }}
                                        placeholder="Ask Xlog about your security posture..."
                                        rows={1}
                                        className="min-h-[32px] flex-1 resize-none bg-transparent py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                                    />
                                    <Button
                                        type="submit"
                                        size="icon"
                                        className="size-8 shrink-0 rounded-lg"
                                        disabled={sending || !input.trim()}
                                    >
                                        {sending ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : (
                                            <ArrowUp className="size-4" />
                                        )}
                                    </Button>
                                </form>

                                <div className="flex flex-wrap gap-2">
                                    {quickPrompts.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            disabled={sending}
                                            onClick={() => sendMessage(prompt)}
                                            className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
}
