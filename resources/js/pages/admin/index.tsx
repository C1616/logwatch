import { Head, useForm } from '@inertiajs/react';
import {
    Github,
    Gitlab,
    CreditCard,
    Loader2,
    Tags,
    Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type GithubSettings = {
    app_id: string;
    app_slug: string;
    has_private_key: boolean;
    has_webhook_secret: boolean;
};

type GitlabSettings = {
    client_id: string;
    redirect_uri: string;
    base_url: string;
    has_client_secret: boolean;
    has_webhook_secret: boolean;
};

type LipilaSettings = {
    mode: 'test' | 'live';
    has_api_key: boolean;
    has_webhook_secret: boolean;
};

type AiDefaultSettings = {
    provider: string;
    model: string;
    has_api_key: boolean;
};

type PlanSettings = {
    id: number;
    key: string;
    name: string;
    price: number;
    currency: string;
    interval: string | null;
    is_active: boolean;
};

export default function InstanceAdminIndex({
    github,
    gitlab,
    lipila,
    aiDefault,
    plans,
    webhookUrls,
}: {
    github: GithubSettings;
    gitlab: GitlabSettings;
    lipila: LipilaSettings;
    aiDefault: AiDefaultSettings;
    plans: PlanSettings[];
    webhookUrls: {
        github: string;
        lipila: string;
        gitlabRedirect: string;
        gitlab: string;
    };
}) {
    const githubForm = useForm({
        app_id: github.app_id,
        app_slug: github.app_slug,
        private_key: '',
        webhook_secret: '',
    });

    const gitlabForm = useForm({
        client_id: gitlab.client_id,
        redirect_uri: gitlab.redirect_uri,
        base_url: gitlab.base_url,
        client_secret: '',
        webhook_secret: '',
    });

    const lipilaForm = useForm({
        mode: lipila.mode,
        api_key: '',
        webhook_secret: '',
    });

    const aiDefaultForm = useForm({
        provider: aiDefault.provider,
        model: aiDefault.model,
        api_key: '',
    });

    const submitGithub = (e: React.FormEvent) => {
        e.preventDefault();
        githubForm.patch('/admin/github', {
            onSuccess: () => {
                toast.success('GitHub App settings updated');
                githubForm.setData((data) => ({
                    ...data,
                    private_key: '',
                    webhook_secret: '',
                }));
            },
        });
    };

    const submitGitlab = (e: React.FormEvent) => {
        e.preventDefault();
        gitlabForm.patch('/admin/gitlab', {
            onSuccess: () => {
                toast.success('GitLab App settings updated');
                gitlabForm.setData((data) => ({
                    ...data,
                    client_secret: '',
                    webhook_secret: '',
                }));
            },
        });
    };

    const submitLipila = (e: React.FormEvent) => {
        e.preventDefault();
        lipilaForm.patch('/admin/lipila', {
            onSuccess: () => {
                toast.success('Lipila settings updated');
                lipilaForm.setData((data) => ({
                    ...data,
                    api_key: '',
                    webhook_secret: '',
                }));
            },
        });
    };

    const submitAiDefault = (e: React.FormEvent) => {
        e.preventDefault();
        aiDefaultForm.patch('/admin/ai', {
            onSuccess: () => {
                toast.success('Default AI provider updated');
                aiDefaultForm.setData((data) => ({ ...data, api_key: '' }));
            },
        });
    };

    return (
        <>
            <Head title="Instance Admin" />

            <div className="space-y-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Instance Admin
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Configure the integrations and payment provider for this
                        Logwatch instance. Only you, the instance operator, can see
                        this page.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Github className="size-4" />
                                <CardTitle>GitHub App</CardTitle>
                            </div>
                            <CardDescription>
                                Used for the "Connect your repositories" step in
                                onboarding.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submitGithub} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>App ID</Label>
                                        <Input
                                            value={githubForm.data.app_id}
                                            onChange={(e) =>
                                                githubForm.setData(
                                                    'app_id',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>App Slug</Label>
                                        <Input
                                            value={githubForm.data.app_slug}
                                            onChange={(e) =>
                                                githubForm.setData(
                                                    'app_slug',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="xlog-security"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Label>Private Key (.pem)</Label>
                                        {github.has_private_key && (
                                            <Badge variant="secondary">
                                                Set
                                            </Badge>
                                        )}
                                    </div>
                                    <textarea
                                        value={githubForm.data.private_key}
                                        onChange={(e) =>
                                            githubForm.setData(
                                                'private_key',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            github.has_private_key
                                                ? 'Leave blank to keep the current key'
                                                : '-----BEGIN RSA PRIVATE KEY-----'
                                        }
                                        rows={4}
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs shadow-xs outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Label>Webhook Secret</Label>
                                        {github.has_webhook_secret && (
                                            <Badge variant="secondary">
                                                Set
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Needed for PR reviews. In the GitHub App
                                        turn on Webhook, use this URL and the
                                        same secret, and subscribe to Pull
                                        request events:{' '}
                                        <code>{webhookUrls.github}</code>
                                    </p>
                                    <Input
                                        type="password"
                                        value={githubForm.data.webhook_secret}
                                        onChange={(e) =>
                                            githubForm.setData(
                                                'webhook_secret',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            github.has_webhook_secret
                                                ? 'Leave blank to keep the current secret'
                                                : ''
                                        }
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        disabled={githubForm.processing}
                                    >
                                        {githubForm.processing && (
                                            <Loader2 className="size-4 animate-spin" />
                                        )}
                                        Save
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Gitlab className="size-4" />
                                <CardTitle>GitLab App</CardTitle>
                            </div>
                            <CardDescription>
                                OAuth Application (Application ID + Secret) from
                                your GitLab instance's user settings.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submitGitlab} className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Application ID</Label>
                                    <Input
                                        value={gitlabForm.data.client_id}
                                        onChange={(e) =>
                                            gitlabForm.setData(
                                                'client_id',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Label>Secret</Label>
                                        {gitlab.has_client_secret && (
                                            <Badge variant="secondary">
                                                Set
                                            </Badge>
                                        )}
                                    </div>
                                    <Input
                                        type="password"
                                        value={gitlabForm.data.client_secret}
                                        onChange={(e) =>
                                            gitlabForm.setData(
                                                'client_secret',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            gitlab.has_client_secret
                                                ? 'Leave blank to keep the current secret'
                                                : ''
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Redirect URI</Label>
                                    <Input
                                        value={gitlabForm.data.redirect_uri}
                                        onChange={(e) =>
                                            gitlabForm.setData(
                                                'redirect_uri',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={webhookUrls.gitlabRedirect}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Register exactly this address as the
                                        Redirect URI in GitLab:{' '}
                                        <code>
                                            {webhookUrls.gitlabRedirect}
                                        </code>
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label>GitLab URL (self-hosted only)</Label>
                                    <Input
                                        value={gitlabForm.data.base_url}
                                        onChange={(e) =>
                                            gitlabForm.setData(
                                                'base_url',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="https://gitlab.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Label>Webhook Secret</Label>
                                        {gitlab.has_webhook_secret && (
                                            <Badge variant="secondary">
                                                Set
                                            </Badge>
                                        )}
                                    </div>
                                    <Input
                                        type="password"
                                        value={gitlabForm.data.webhook_secret}
                                        onChange={(e) =>
                                            gitlabForm.setData(
                                                'webhook_secret',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            gitlab.has_webhook_secret
                                                ? 'Leave blank to keep the current secret'
                                                : ''
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Needed for PR reviews on GitLab. Logwatch
                                        registers this webhook automatically on
                                        each project you connect, using this
                                        secret and{' '}
                                        <code>{webhookUrls.gitlab}</code>.
                                    </p>
                                </div>
                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        disabled={gitlabForm.processing}
                                    >
                                        {gitlabForm.processing && (
                                            <Loader2 className="size-4 animate-spin" />
                                        )}
                                        Save
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <CreditCard className="size-4" />
                            <CardTitle>Lipila (Payments)</CardTitle>
                        </div>
                        <CardDescription>
                            Card payments for Platform subscriptions and
                            one-time pentests.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitLipila} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Mode</Label>
                                <Select
                                    value={lipilaForm.data.mode}
                                    onValueChange={(v) =>
                                        lipilaForm.setData(
                                            'mode',
                                            v as 'test' | 'live',
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="test">
                                            Sandbox
                                        </SelectItem>
                                        <SelectItem value="live">
                                            Live
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Label>API Key</Label>
                                    {lipila.has_api_key && (
                                        <Badge variant="secondary">Set</Badge>
                                    )}
                                </div>
                                <Input
                                    type="password"
                                    value={lipilaForm.data.api_key}
                                    onChange={(e) =>
                                        lipilaForm.setData(
                                            'api_key',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={
                                        lipila.has_api_key
                                            ? 'Leave blank to keep the current key'
                                            : ''
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Label>Webhook Secret</Label>
                                    {lipila.has_webhook_secret && (
                                        <Badge variant="secondary">Set</Badge>
                                    )}
                                </div>
                                <Input
                                    type="password"
                                    value={lipilaForm.data.webhook_secret}
                                    onChange={(e) =>
                                        lipilaForm.setData(
                                            'webhook_secret',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={
                                        lipila.has_webhook_secret
                                            ? 'Leave blank to keep the current secret'
                                            : 'whsec_...'
                                    }
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={lipilaForm.processing}
                                >
                                    {lipilaForm.processing && (
                                        <Loader2 className="size-4 animate-spin" />
                                    )}
                                    Save
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Sparkles className="size-4" />
                            <CardTitle>Default AI Provider</CardTitle>
                        </div>
                        <CardDescription>
                            Used for AI-assisted findings, chat and patch
                            suggestions on any project that hasn't configured
                            its own AI provider key. Gemini has the most usable
                            free tier. The API key belongs to the provider you
                            pick, so enter a new key when you switch.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitAiDefault} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Provider</Label>
                                <Select
                                    value={aiDefaultForm.data.provider}
                                    onValueChange={(value) =>
                                        aiDefaultForm.setData('provider', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="gemini">
                                            Google Gemini
                                        </SelectItem>
                                        <SelectItem value="anthropic">
                                            Anthropic (Claude)
                                        </SelectItem>
                                        <SelectItem value="openai">
                                            OpenAI (ChatGPT)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Label>API Key</Label>
                                    {aiDefault.has_api_key && (
                                        <Badge variant="secondary">Set</Badge>
                                    )}
                                </div>
                                <Input
                                    type="password"
                                    value={aiDefaultForm.data.api_key}
                                    onChange={(e) =>
                                        aiDefaultForm.setData(
                                            'api_key',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={
                                        aiDefault.has_api_key
                                            ? 'Leave blank to keep the current key'
                                            : ''
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Model</Label>
                                <Input
                                    value={aiDefaultForm.data.model}
                                    onChange={(e) =>
                                        aiDefaultForm.setData(
                                            'model',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={
                                        {
                                            gemini: 'gemini-3.1-flash-lite',
                                            anthropic: 'claude-haiku-4-5',
                                            openai: 'gpt-4o-mini',
                                        }[aiDefaultForm.data.provider]
                                    }
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={aiDefaultForm.processing}
                                >
                                    {aiDefaultForm.processing && (
                                        <Loader2 className="size-4 animate-spin" />
                                    )}
                                    Save
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Tags className="size-4" />
                            <CardTitle>Plans &amp; Pricing</CardTitle>
                        </div>
                        <CardDescription>
                            What customers are charged on the Billing page.
                            Deactivating a plan hides it from checkout.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {plans.map((plan) => (
                            <PlanRow key={plan.id} plan={plan} />
                        ))}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function PlanRow({ plan }: { plan: PlanSettings }) {
    const form = useForm({
        name: plan.name,
        price: String(plan.price),
        currency: plan.currency,
        is_active: plan.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch(`/admin/plans/${plan.id}`, {
            preserveScroll: true,
            onSuccess: () => toast.success(`${form.data.name} plan updated`),
        });
    };

    return (
        <form
            onSubmit={submit}
            className="grid grid-cols-1 items-end gap-4 rounded-lg border border-border p-4 md:grid-cols-[2fr_1fr_1fr_auto_auto]"
        >
            <div className="space-y-2">
                <Label>
                    Name{' '}
                    <span className="text-xs text-muted-foreground">
                        ({plan.interval ? `per ${plan.interval}` : 'one-time'})
                    </span>
                </Label>
                <Input
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                />
                {form.errors.name && (
                    <p className="text-xs text-red-500">{form.errors.name}</p>
                )}
            </div>
            <div className="space-y-2">
                <Label>Price</Label>
                <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.data.price}
                    onChange={(e) => form.setData('price', e.target.value)}
                />
                {form.errors.price && (
                    <p className="text-xs text-red-500">{form.errors.price}</p>
                )}
            </div>
            <div className="space-y-2">
                <Label>Currency</Label>
                <Input
                    maxLength={3}
                    value={form.data.currency}
                    onChange={(e) =>
                        form.setData('currency', e.target.value.toUpperCase())
                    }
                />
                {form.errors.currency && (
                    <p className="text-xs text-red-500">
                        {form.errors.currency}
                    </p>
                )}
            </div>
            <label className="flex h-9 items-center gap-2 text-sm">
                <Checkbox
                    checked={form.data.is_active}
                    onCheckedChange={(checked) =>
                        form.setData('is_active', checked === true)
                    }
                />
                Active
            </label>
            <Button type="submit" disabled={form.processing}>
                {form.processing && <Loader2 className="size-4 animate-spin" />}
                Save
            </Button>
        </form>
    );
}
