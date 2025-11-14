'use client';

import React, { useState } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    User,
    Bell,
    Shield,
    Moon,
    Globe,
    Smartphone,
    Mail,
    Lock,
    Trash2,
    Save
} from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
    const [darkMode, setDarkMode] = useState(false);
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [medicationReminders, setMedicationReminders] = useState(true);
    const [appointmentReminders, setAppointmentReminders] = useState(true);

    const handleSave = () => {
        toast.success('Settings saved successfully!');
    };

    return (
        <section className="h-full flex flex-col mx-auto w-full overflow-hidden">
            {/* Header */}
            <header className="flex h-16 shrink-0 items-center gap-2 justify-between px-4 relative border-b">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <h3 className="font-bold text-xl">Settings</h3>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    <Tabs defaultValue="profile" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="profile">Profile</TabsTrigger>
                            <TabsTrigger value="notifications">Notifications</TabsTrigger>
                            <TabsTrigger value="privacy">Privacy</TabsTrigger>
                            <TabsTrigger value="appearance">Appearance</TabsTrigger>
                        </TabsList>

                        {/* Profile Settings */}
                        <TabsContent value="profile" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="w-5 h-5" />
                                        Personal Information
                                    </CardTitle>
                                    <CardDescription>
                                        Update your personal information and contact details
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name</Label>
                                            <Input id="firstName" placeholder="Enter your first name" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name</Label>
                                            <Input id="lastName" placeholder="Enter your last name" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <div className="flex gap-2">
                                            <Mail className="w-5 h-5 mt-2 text-muted-foreground" />
                                            <Input id="email" type="email" placeholder="your.email@example.com" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <div className="flex gap-2">
                                            <Smartphone className="w-5 h-5 mt-2 text-muted-foreground" />
                                            <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                            <Input id="dateOfBirth" type="date" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="gender">Gender</Label>
                                            <Select>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="male">Male</SelectItem>
                                                    <SelectItem value="female">Female</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <Button onClick={handleSave} className="w-full md:w-auto">
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Changes
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Shield className="w-5 h-5" />
                                        Medical Information
                                    </CardTitle>
                                    <CardDescription>
                                        Keep your medical information up to date
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="bloodType">Blood Type</Label>
                                        <Select>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select blood type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="a+">A+</SelectItem>
                                                <SelectItem value="a-">A-</SelectItem>
                                                <SelectItem value="b+">B+</SelectItem>
                                                <SelectItem value="b-">B-</SelectItem>
                                                <SelectItem value="ab+">AB+</SelectItem>
                                                <SelectItem value="ab-">AB-</SelectItem>
                                                <SelectItem value="o+">O+</SelectItem>
                                                <SelectItem value="o-">O-</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="allergies">Allergies</Label>
                                        <Input
                                            id="allergies"
                                            placeholder="List any allergies (comma separated)"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="emergencyContact">Emergency Contact</Label>
                                        <Input
                                            id="emergencyContact"
                                            placeholder="Emergency contact name and phone"
                                        />
                                    </div>

                                    <Button onClick={handleSave} className="w-full md:w-auto">
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Medical Info
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Notifications Settings */}
                        <TabsContent value="notifications" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bell className="w-5 h-5" />
                                        Notification Preferences
                                    </CardTitle>
                                    <CardDescription>
                                        Manage how you receive notifications
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="email-notifications" className="text-base">
                                                Email Notifications
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Receive notifications via email
                                            </p>
                                        </div>
                                        <Switch
                                            id="email-notifications"
                                            checked={emailNotifications}
                                            onCheckedChange={setEmailNotifications}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="push-notifications" className="text-base">
                                                Push Notifications
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Receive push notifications on your device
                                            </p>
                                        </div>
                                        <Switch
                                            id="push-notifications"
                                            checked={pushNotifications}
                                            onCheckedChange={setPushNotifications}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="medication-reminders" className="text-base">
                                                Medication Reminders
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Get reminded when it's time to take medication
                                            </p>
                                        </div>
                                        <Switch
                                            id="medication-reminders"
                                            checked={medicationReminders}
                                            onCheckedChange={setMedicationReminders}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="appointment-reminders" className="text-base">
                                                Appointment Reminders
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Get reminded about upcoming appointments
                                            </p>
                                        </div>
                                        <Switch
                                            id="appointment-reminders"
                                            checked={appointmentReminders}
                                            onCheckedChange={setAppointmentReminders}
                                        />
                                    </div>

                                    <Button onClick={handleSave} className="w-full md:w-auto">
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Preferences
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Privacy & Security Settings */}
                        <TabsContent value="privacy" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Lock className="w-5 h-5" />
                                        Security
                                    </CardTitle>
                                    <CardDescription>
                                        Manage your account security settings
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="current-password">Current Password</Label>
                                        <Input id="current-password" type="password" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="new-password">New Password</Label>
                                        <Input id="new-password" type="password" />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                                        <Input id="confirm-password" type="password" />
                                    </div>

                                    <Button onClick={handleSave} className="w-full md:w-auto">
                                        <Lock className="w-4 h-4 mr-2" />
                                        Update Password
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Shield className="w-5 h-5" />
                                        Privacy Settings
                                    </CardTitle>
                                    <CardDescription>
                                        Control your data and privacy
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="data-sharing" className="text-base">
                                                Data Sharing
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Share anonymous data to improve the service
                                            </p>
                                        </div>
                                        <Switch id="data-sharing" />
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="activity-tracking" className="text-base">
                                                Activity Tracking
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Allow tracking of app usage for analytics
                                            </p>
                                        </div>
                                        <Switch id="activity-tracking" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-destructive">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-destructive">
                                        <Trash2 className="w-5 h-5" />
                                        Danger Zone
                                    </CardTitle>
                                    <CardDescription>
                                        Irreversible actions for your account
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Button variant="destructive" className="w-full md:w-auto">
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Delete Account
                                        </Button>
                                        <p className="text-sm text-muted-foreground">
                                            This action cannot be undone. All your data will be permanently deleted.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Appearance Settings */}
                        <TabsContent value="appearance" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Moon className="w-5 h-5" />
                                        Theme
                                    </CardTitle>
                                    <CardDescription>
                                        Customize how the app looks
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="dark-mode" className="text-base">
                                                Dark Mode
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Enable dark theme for the application
                                            </p>
                                        </div>
                                        <Switch
                                            id="dark-mode"
                                            checked={darkMode}
                                            onCheckedChange={setDarkMode}
                                        />
                                    </div>

                                    <Separator />

                                    <div className="space-y-2">
                                        <Label htmlFor="theme">Theme Selection</Label>
                                        <Select defaultValue="system">
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select theme" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="light">Light</SelectItem>
                                                <SelectItem value="dark">Dark</SelectItem>
                                                <SelectItem value="system">System</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Globe className="w-5 h-5" />
                                        Language & Region
                                    </CardTitle>
                                    <CardDescription>
                                        Set your preferred language and region
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="language">Language</Label>
                                        <Select defaultValue="en">
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select language" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="en">English</SelectItem>
                                                <SelectItem value="id">Bahasa Indonesia</SelectItem>
                                                <SelectItem value="es">Español</SelectItem>
                                                <SelectItem value="fr">Français</SelectItem>
                                                <SelectItem value="de">Deutsch</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="timezone">Timezone</Label>
                                        <Select defaultValue="utc">
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select timezone" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="utc">UTC</SelectItem>
                                                <SelectItem value="asia-jakarta">Asia/Jakarta (WIB)</SelectItem>
                                                <SelectItem value="america-new-york">America/New York (EST)</SelectItem>
                                                <SelectItem value="europe-london">Europe/London (GMT)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Button onClick={handleSave} className="w-full md:w-auto">
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Settings
                                    </Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </section>
    );
}