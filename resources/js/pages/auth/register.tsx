import { Form, Head, Link } from '@inertiajs/react';
import { Chrome, Mail, User } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export default function Register() {
    return (
        <>
            <Head title="Register" />

            <div className="mb-7 grid grid-cols-2 rounded-xl border border-border bg-secondary p-1 text-center">
                <Link
                    href="/login"
                    className="flex min-h-9 items-center justify-center rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                    Log in
                </Link>
                <span className="flex min-h-9 items-center justify-center rounded-lg bg-card text-xs font-semibold text-foreground shadow-sm">
                    Create account
                </span>
            </div>

            <Form
                action="/register"
                method="post"
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-1">
                            <Label htmlFor="name">Name</Label>
                            <div className="relative">
                                <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="name"
                                    name="name"
                                    placeholder="Full name"
                                    className="h-11 rounded-lg border-border bg-input/50 pl-9"
                                />
                            </div>
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="email">Email address</Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={2}
                                    autoComplete="email"
                                    name="email"
                                    placeholder="you@company.com"
                                    className="h-11 rounded-lg border-border bg-input/50 pl-9"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                withIcon
                                className="h-11 rounded-lg border-border bg-input/50"
                                required
                                tabIndex={3}
                                autoComplete="new-password"
                                name="password"
                                placeholder="Create a password"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="password_confirmation">
                                Confirm password
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                withIcon
                                className="h-11 rounded-lg border-border bg-input/50"
                                required
                                tabIndex={4}
                                autoComplete="new-password"
                                name="password_confirmation"
                                placeholder="Confirm password"
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="mt-2 h-11 w-full gap-2 rounded-lg"
                            tabIndex={5}
                            data-test="register-user-button"
                        >
                            {processing && <Spinner />}
                            Create account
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

            <p className="mt-7 text-center text-xs text-muted-foreground">
                Already have an account?{' '}
                <Link
                    href="/login"
                    className="font-semibold text-foreground hover:text-muted-foreground"
                >
                    Log in
                </Link>
            </p>
        </>
    );
}

Register.layout = {
    title: 'Create your workspace',
    description: 'Enter your details below to get started with Logwatch.',
};
