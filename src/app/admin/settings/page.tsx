'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Spinner } from '@/components/ui/spinner';
import type { SiteSettings } from '@/lib/types';
import { X } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';

function DistrictManagement() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [districts, setDistricts] = useState<string[]>([]);
  const [newDistrict, setNewDistrict] = useState('');
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;
    
    async function fetchDistricts() {
      setLoading(true);
      console.log('[Districts] Fetching districts. User UID:', user?.uid);
      const settingsDocRef = doc(firestore, 'settings', 'global');
      try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
          console.log('[Districts] Settings document found.');
          setDistricts(docSnap.data().districts || []);
        } else {
          console.log('[Districts] Settings document does not exist.');
        }
      } catch (error) {
        console.error('Error fetching districts:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch districts.',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchDistricts();
  }, [firestore, toast, user]);

  const handleAddDistrict = async () => {
    if (!firestore) return;
    const settingsDocRef = doc(firestore, 'settings', 'global');
    if (!newDistrict.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'District name cannot be empty.',
      });
      return;
    }
    setIsUpdating(true);
    try {
      await setDoc(settingsDocRef, { districts: arrayUnion(newDistrict.trim()) }, { merge: true });
      setDistricts([...districts, newDistrict.trim()]);
      setNewDistrict('');
      toast({
        title: 'Success',
        description: 'District added successfully.',
      });
    } catch (error) {
      console.error('Error adding district:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not add district.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteDistrict = async (districtToDelete: string) => {
    if (!firestore) return;
    const settingsDocRef = doc(firestore, 'settings', 'global');
    setIsUpdating(true);
    try {
      await setDoc(settingsDocRef, { districts: arrayRemove(districtToDelete) }, { merge: true });
      setDistricts(districts.filter((dist) => dist !== districtToDelete));
      toast({
        title: 'Success',
        description: 'District deleted successfully.',
      });
    } catch (error) {
      console.error('Error deleting district:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete district.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
      <Card>
        <CardHeader>
          <CardTitle>State/District Management</CardTitle>
          <CardDescription>
            Manage the list of states or districts used in the application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Spinner />
            </div>
          ) : (
             <div className="space-y-6">
              <div className="flex w-full max-w-sm items-center space-x-2">
                <Input
                  type="text"
                  placeholder="New district name"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  disabled={isUpdating}
                />
                <Button onClick={handleAddDistrict} disabled={isUpdating || !firestore}>
                  {isUpdating ? <Spinner /> : 'Add'}
                </Button>
              </div>

              <div className="space-y-2">
                  <h4 className="font-medium">Existing Districts</h4>
                  <div className="flex flex-wrap gap-2">
                      {districts.length > 0 ? (
                          districts.map((dist) => (
                              <div key={dist} className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                                  <span>{dist}</span>
                                  <button onClick={() => handleDeleteDistrict(dist)} disabled={isUpdating} className="rounded-full text-muted-foreground hover:text-foreground">
                                      <X className="h-4 w-4" />
                                  </button>
                              </div>
                          ))
                      ) : (
                          <p className="text-sm text-muted-foreground">No districts found.</p>
                      )}
                  </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
  );
}


export default function AdminSettingsPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [settings, setSettings] = useState<SiteSettings>({
    maintenanceMode: false,
    siteTitle: 'Karnataka News Buzz',
    adminContact: '',
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) return;
    
    async function fetchSettings() {
      console.log('[Settings] Fetching settings. User UID:', user?.uid);
      const settingsDocRef = doc(firestore, 'settings', 'global');
      try {
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists()) {
          console.log('[Settings] Settings document found.');
          setSettings(docSnap.data() as SiteSettings);
        } else {
          console.log('[Settings] Settings document does not exist.');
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
  }, [firestore, toast, user]);

  const handleSave = async () => {
    if (!firestore) return;
    const settingsDocRef = doc(firestore, 'settings', 'global');
    setIsSaving(true);
    try {
      await setDoc(settingsDocRef, { 
        siteTitle: settings.siteTitle,
        adminContact: settings.adminContact,
        maintenanceMode: settings.maintenanceMode,
      }, { merge: true });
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
            <Button onClick={handleSave} disabled={isSaving || !firestore}>
                {isSaving && <Spinner className="mr-2"/>}
                Save Settings
            </Button>
        </CardFooter>
      </Card>
      
      <DistrictManagement />
    </div>
  );
}
