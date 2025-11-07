import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ShieldAlert } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>Application Settings</CardTitle>
                <CardDescription>
                Manage general application settings.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-center space-x-2">
                    <Switch id="maintenance-mode" />
                    <Label htmlFor="maintenance-mode">Enable Maintenance Mode</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                    When enabled, visitors will see a maintenance page instead of the main site. Admins will still be able to access the site.
                </p>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>State/District Management</CardTitle>
                <CardDescription>
                Manage the list of states or districts used in the application.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>State and district management interface coming soon...</p>
            </CardContent>
        </Card>
    </div>
  );
}
