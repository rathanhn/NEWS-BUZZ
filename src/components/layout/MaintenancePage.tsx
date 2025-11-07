import { Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteSettings } from '@/lib/types';

interface MaintenancePageProps {
    settings: SiteSettings;
}

export function MaintenancePage({ settings }: MaintenancePageProps) {
    const whatsappUrl = `https://wa.me/${settings.adminContact}?text=Hello%20Admin,%20I%20have%20a%20question%20about%20the%20site.`;

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
        <div className="flex flex-col items-center gap-4">
            <Wrench className="h-16 w-16 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Under Maintenance
            </h1>
            <p className="max-w-md text-lg text-muted-foreground">
                {settings.siteTitle} is currently undergoing scheduled maintenance. We should be back online shortly. Thank you for your patience!
            </p>
            {settings.adminContact && (
                <Button asChild size="lg">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                        Contact Admin
                    </a>
                </Button>
            )}
        </div>
    </div>
  );
}
