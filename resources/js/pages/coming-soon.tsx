import { Head } from '@inertiajs/react';
import { Construction } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

type Props = {
    feature: string;
};

export default function ComingSoon({ feature }: Props) {
    return (
        <>
            <Head title={feature} />

            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <Card className="max-w-md border-border bg-card shadow-sm">
                    <CardContent className="flex flex-col items-center gap-4 p-10">
                        <Construction className="size-10 text-muted-foreground" />
                        <div className="space-y-1">
                            <h1 className="text-lg font-semibold text-foreground">
                                {feature}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                This feature is coming soon.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
