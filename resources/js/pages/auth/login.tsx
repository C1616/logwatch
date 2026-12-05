import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, Chrome, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    return (
        <>
            <Head title="Log in" />

            {canRegister && (
                <div className="mb-7 grid grid-cols-2 rounded-xl border border-border bg-secondary p-1 text-center">
                    <span className="flex min-h-9 items-center justify-center rounded-lg bg-card text-xs font-semibold text-foreground shadow-sm">
                        Log in
                    </span>
                    <Link
                        href="/register"
                        className="flex min-h-9 items-center justify-center rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                        Create account
                    </Link>
                </div>
            )}

            <Form
                action="/login"
                method="post"
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-1">
                            <Label htmlFor="email">Email address</Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="you@company.com"
                                    className="h-11 rounded-lg border-border bg-input/50 pl-9"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                                {canResetPassword && (
                                    <Link
                                        href="/forgot-password"
                                        tabIndex={5}
                                        className="text-xs font-medium text-muted-foreground hover:text-foreground"
                                    >
                                        Forgot password?
                                    </Link>
                                )}
                            </div>
                            <PasswordInput
                                id="password"
                                withIcon
                                className="h-11 rounded-lg border-border bg-input/50"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                            <Checkbox
                                id="remember"
                                name="remember"
                                tabIndex={3}
                            />
                            <Label
                                htmlFor="remember"
                                className="text-xs text-muted-foreground"
                            >
                                Keep me signed in
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            className="mt-2 h-11 w-full gap-2 rounded-lg"
                            tabIndex={4}
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            Log in
                            {!processing && <ArrowRight className="size-4" />}
                        </Button>
                    </>
                )}
            </Form>

            <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    or continue with
                </span>
                <span className="h-px flex-1 bg-border" />
            </div>

            <Button
                variant="outline"
                className="h-11 w-full gap-2 rounded-lg"
                disabled
            >
                <Chrome className="size-4" />
                Continue with Google
            </Button>

            {canRegister && (
                <p className="mt-7 text-center text-xs text-muted-foreground">
                    New to Logwatch?{' '}
                    <Link
                        href="/register"
                        className="font-semibold text-foreground hover:text-muted-foreground"
                    >
                        Create an account
                    </Link>
                </p>
            )}

            {status && (
                <div className="mt-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Sign in to your workspace',
    description: 'Enter your details to access your workspace.',
};
