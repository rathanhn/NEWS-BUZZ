'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Spinner } from '@/components/ui/spinner';
import type { SiteSettings } from '@/lib/types';

const settingsDocRef = doc(db, 'settings', 'global');

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    maintenanceMode: false,
    siteTitle: 'Karnataka News Buzz',
    adminContact: '',
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSettings() {
      try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as SiteSettings);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch site settings.',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, [toast]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await setDoc(settingsDocRef, settings, { merge: true });
      toast({
        title: 'Settings Saved',
        description: 'Your changes have been successfully saved.',
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  }

  const handleSwitchChange = (checked: boolean) => {
     setSettings(prev => ({ ...prev, maintenanceMode: checked }));
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Application Settings</CardTitle>
          <CardDescription>
            Manage general application settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="siteTitle">Site Title</Label>
                <Input id="siteTitle" name="siteTitle" value={settings.siteTitle} onChange={handleInputChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="adminContact">Admin WhatsApp Number</Label>
                <Input id="adminContact" name="adminContact" placeholder="e.g., 919876543210" value={settings.adminContact} onChange={handleInputChange} />
                <p className="text-sm text-muted-foreground">Used for the 'Contact Admin' link during maintenance mode. Include country code without '+' or spaces.</p>
            </div>
            <div className="flex items-center space-x-3">
                <Switch 
                    id="maintenanceMode" 
                    checked={settings.maintenanceMode}
                    onCheckedChange={handleSwitchChange}
                />
                <Label htmlFor="maintenanceMode">Enable Maintenance Mode</Label>
            </div>
            <p className="text-sm text-muted-foreground">
                When enabled, visitors will see a maintenance page instead of the main site. Admins will still be able to access the site.
            </p>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
            <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Spinner className="mr-2"/>}
                Save Settings
            </Button>
        </CardFooter>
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
