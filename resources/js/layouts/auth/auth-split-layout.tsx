import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh w-full bg-background font-sans text-foreground lg:grid-cols-[1fr_440px]">
            <section className="hidden flex-col items-center justify-between border-r border-border bg-secondary p-10 text-center lg:flex xl:p-14">
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-sm">
                        <AppLogoIcon className="size-5" />
                    </div>
                    <div className="text-left">
                        <p className="text-sm leading-none font-bold text-foreground">
                            Xlog
                        </p>
                        <p className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-muted-foreground">
                            MONITORING
                        </p>
                    </div>
                </Link>

                <div className="relative mb-20 max-w-md">
                    <div className="mx-auto mb-7 flex size-12 items-center justify-center rounded-2xl border border-border bg-card">
                        <ShieldCheck className="size-5 text-foreground" />
                    </div>
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                        Platform workspace
                    </p>
                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">
                        Monitor, protect, and respond — with AI.
                    </h1>
                    <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
                        A calm, focused workspace for application health,
                        security signals, AI-assisted pentesting, logs, and team
                        operations.
                    </p>
                </div>

                <div className="relative flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full bg-foreground" />
                    All systems operational
                </div>
            </section>

            <section className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-[360px]">
                    <Link
                        href="/"
                        className="mb-10 flex items-center gap-3 lg:hidden"
                    >
                        <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-secondary">
                            <AppLogoIcon className="size-5" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm leading-none font-bold text-foreground">
                                Xlog
                            </p>
                            <p className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-muted-foreground">
                                MONITORING
                            </p>
                        </div>
                    </Link>

                    <div className="text-center">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                            Welcome back
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                            {title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    <div className="mt-7">{children}</div>
                </div>
            </section>
        </div>
    );
}
