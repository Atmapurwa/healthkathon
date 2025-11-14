'use client';

import React, { useState, useMemo } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Bell,
    Plus,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock,
    Calendar as CalendarIcon,
    Pill,
    Edit,
    AlertCircle,
    TrendingUp,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    type Reminder,
    type ReminderLog,
    generateDefaultTimes,
    getRemindersForDate,
    getUpcomingReminders,
    getAdherenceStats,
    updateMissedReminders,
} from '@/lib/reminders-db';
import { format } from 'date-fns';

// Mock data for demonstration
const MOCK_REMINDERS: Reminder[] = [
    {
        id: '1',
        medicineName: 'Aspirin',
        dosage: '100mg',
        frequency: 'Once daily',
        times: ['09:00'],
        startDate: '2025-01-01',
        notes: 'Take with food',
        withFood: true,
        active: true,
    },
    {
        id: '2',
        medicineName: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        times: ['20:00'],
        startDate: '2025-01-15',
        notes: 'For blood pressure',
        withFood: false,
        active: true,
    },
];

export default function RemindersPage() {
    const [reminders, setReminders] = useState<Reminder[]>(MOCK_REMINDERS);
    const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        medicineName: '',
        dosage: '',
        frequency: '',
        times: ['09:00'],
        startDate: new Date(),
        endDate: undefined as Date | undefined,
        notes: '',
        withFood: false,
        daysOfWeek: [] as number[],
    });

    // Get reminders for selected date
    const dailyReminders = useMemo(
        () => getRemindersForDate(reminders, selectedDate),
        [reminders, selectedDate]
    );

    // Get upcoming reminders
    const upcomingReminders = useMemo(
        () => getUpcomingReminders(reminders, reminderLogs),
        [reminders, reminderLogs]
    );

    // Get adherence stats
    const adherenceStats = useMemo(
        () => getAdherenceStats(reminderLogs),
        [reminderLogs]
    );

    const handleAddReminder = () => {
        if (!formData.medicineName || !formData.dosage || !formData.frequency) {
            toast.error('Please fill in all required fields');
            return;
        }

        if (formData.times.length === 0) {
            toast.error('Please add at least one reminder time');
            return;
        }

        const newReminder: Reminder = {
            id: Date.now().toString(),
            medicineName: formData.medicineName,
            dosage: formData.dosage,
            frequency: formData.frequency,
            times: formData.times,
            startDate: formData.startDate.toISOString().split('T')[0],
            endDate: formData.endDate?.toISOString().split('T')[0],
            notes: formData.notes,
            withFood: formData.withFood,
            daysOfWeek: formData.daysOfWeek.length > 0 ? formData.daysOfWeek : undefined,
            active: true,
        };

        setReminders([...reminders, newReminder]);
        resetForm();
        setIsAddDialogOpen(false);
        toast.success('Reminder added successfully');
    };

    const resetForm = () => {
        setFormData({
            medicineName: '',
            dosage: '',
            frequency: '',
            times: ['09:00'],
            startDate: new Date(),
            endDate: undefined,
            notes: '',
            withFood: false,
            daysOfWeek: [],
        });
    };

    const handleRemoveReminder = (id: string) => {
        setReminders(reminders.filter((r) => r.id !== id));
        toast.success('Reminder removed');
    };

    const handleToggleActive = (id: string) => {
        setReminders(
            reminders.map((r) =>
                r.id === id ? { ...r, active: !r.active } : r
            )
        );
    };

    const handleAddTime = () => {
        setFormData({
            ...formData,
            times: [...formData.times, '09:00'],
        });
    };

    const handleRemoveTime = (index: number) => {
        setFormData({
            ...formData,
            times: formData.times.filter((_, i) => i !== index),
        });
    };

    const handleTimeChange = (index: number, value: string) => {
        const newTimes = [...formData.times];
        newTimes[index] = value;
        setFormData({ ...formData, times: newTimes });
    };

    const handleFrequencyChange = (frequency: string) => {
        const defaultTimes = generateDefaultTimes(frequency);
        setFormData({
            ...formData,
            frequency,
            times: defaultTimes,
        });
    };

    const toggleDayOfWeek = (day: number) => {
        const daysOfWeek = formData.daysOfWeek.includes(day)
            ? formData.daysOfWeek.filter((d) => d !== day)
            : [...formData.daysOfWeek, day].sort();
        setFormData({ ...formData, daysOfWeek });
    };

    const daysOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <section className="h-full flex flex-col mx-auto w-full overflow-hidden">
            {/* Header */}
            <header className="flex h-16 shrink-0 items-center gap-2 justify-between px-4 relative border-b">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <h3 className="font-bold text-xl">Medication Reminders</h3>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Info Banner */}
                    <Alert className="bg-blue-50 border-blue-200">
                        <Bell className="h-4 w-4 text-blue-600" />
                        <div className="ml-2">
                            <h4 className="font-semibold text-blue-900">Medication Reminders</h4>
                            <p className="text-sm text-blue-800 mt-1">
                                Set up reminders to help you take your medications on time. Never miss a dose again!
                            </p>
                        </div>
                    </Alert>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Active Reminders</p>
                                        <p className="text-2xl font-bold">
                                            {reminders.filter((r) => r.active).length}
                                        </p>
                                    </div>
                                    <Bell className="h-8 w-8 text-blue-500" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Today's Doses</p>
                                        <p className="text-2xl font-bold">
                                            {dailyReminders.reduce((acc, r) => acc + r.times.length, 0)}
                                        </p>
                                    </div>
                                    <Pill className="h-8 w-8 text-green-500" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Adherence Rate</p>
                                        <p className="text-2xl font-bold">
                                            {adherenceStats.adherenceRate.toFixed(0)}%
                                        </p>
                                    </div>
                                    <TrendingUp className="h-8 w-8 text-purple-500" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Upcoming</p>
                                        <p className="text-2xl font-bold">{upcomingReminders.length}</p>
                                    </div>
                                    <Clock className="h-8 w-8 text-orange-500" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Tabs defaultValue="calendar" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="calendar">Calendar View</TabsTrigger>
                            <TabsTrigger value="reminders">All Reminders</TabsTrigger>
                            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                        </TabsList>

                        {/* Calendar View Tab */}
                        <TabsContent value="calendar" className="space-y-4">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Calendar */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <CalendarIcon className="w-5 h-5" />
                                            Select Date
                                        </CardTitle>
                                        <CardDescription>
                                            Choose a date to view scheduled medications
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex justify-center">
                                        <Calendar
                                            mode="single"
                                            selected={selectedDate}
                                            onSelect={(date) => date && setSelectedDate(date)}
                                            className="rounded-md border"
                                        />
                                    </CardContent>
                                </Card>

                                {/* Daily Schedule */}
                                <Card>
                                    <CardHeader>
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Clock className="w-5 h-5" />
                                                    Schedule for {format(selectedDate, 'MMM dd, yyyy')}
                                                </CardTitle>
                                                <CardDescription>
                                                    Medications scheduled for this day
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <ScrollArea className="h-[400px]">
                                            {dailyReminders.length === 0 ? (
                                                <div className="text-center py-12">
                                                    <Pill className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                                    <h3 className="text-lg font-semibold mb-2">
                                                        No Medications Scheduled
                                                    </h3>
                                                    <p className="text-muted-foreground mb-4">
                                                        No reminders scheduled for this date.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {dailyReminders.map((reminder) => (
                                                        <Card key={reminder.id} className="border-2">
                                                            <CardContent className="p-4">
                                                                <div className="space-y-2">
                                                                    <div className="flex justify-between items-start">
                                                                        <div>
                                                                            <h4 className="font-semibold text-lg">
                                                                                {reminder.medicineName}
                                                                            </h4>
                                                                            <p className="text-sm text-muted-foreground">
                                                                                {reminder.dosage}
                                                                            </p>
                                                                        </div>
                                                                        <Badge
                                                                            variant={
                                                                                reminder.active
                                                                                    ? 'default'
                                                                                    : 'secondary'
                                                                            }
                                                                        >
                                                                            {reminder.active ? 'Active' : 'Inactive'}
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {reminder.times.map((time, idx) => (
                                                                            <Badge
                                                                                key={idx}
                                                                                variant="outline"
                                                                                className="text-sm"
                                                                            >
                                                                                <Clock className="w-3 h-3 mr-1" />
                                                                                {time}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                    {reminder.withFood && (
                                                                        <Badge variant="secondary" className="text-xs">
                                                                            Take with food
                                                                        </Badge>
                                                                    )}
                                                                    {reminder.notes && (
                                                                        <p className="text-sm text-muted-foreground italic">
                                                                            {reminder.notes}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </div>
                                            )}
                                        </ScrollArea>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* All Reminders Tab */}
                        <TabsContent value="reminders" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <Bell className="w-5 h-5" />
                                                All Medication Reminders
                                            </CardTitle>
                                            <CardDescription>
                                                Manage all your medication reminders
                                            </CardDescription>
                                        </div>
                                        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button>
                                                    <Plus className="w-4 h-4 mr-2" />
                                                    Add Reminder
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                                <DialogHeader>
                                                    <DialogTitle>Add New Medication Reminder</DialogTitle>
                                                    <DialogDescription>
                                                        Set up a reminder to help you take your medication on time.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="medicine-name">Medicine Name *</Label>
                                                            <Input
                                                                id="medicine-name"
                                                                placeholder="e.g., Aspirin"
                                                                value={formData.medicineName}
                                                                onChange={(e) =>
                                                                    setFormData({
                                                                        ...formData,
                                                                        medicineName: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="dosage">Dosage *</Label>
                                                            <Input
                                                                id="dosage"
                                                                placeholder="e.g., 100mg"
                                                                value={formData.dosage}
                                                                onChange={(e) =>
                                                                    setFormData({
                                                                        ...formData,
                                                                        dosage: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="frequency">Frequency *</Label>
                                                        <Input
                                                            id="frequency"
                                                            placeholder="e.g., Once daily, Twice daily"
                                                            value={formData.frequency}
                                                            onChange={(e) => handleFrequencyChange(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Reminder Times *</Label>
                                                        <div className="space-y-2">
                                                            {formData.times.map((time, index) => (
                                                                <div key={index} className="flex gap-2">
                                                                    <Input
                                                                        type="time"
                                                                        value={time}
                                                                        onChange={(e) =>
                                                                            handleTimeChange(index, e.target.value)
                                                                        }
                                                                    />
                                                                    {formData.times.length > 1 && (
                                                                        <Button
                                                                            variant="outline"
                                                                            size="icon"
                                                                            onClick={() => handleRemoveTime(index)}
                                                                        >
                                                                            <X className="w-4 h-4" />
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            ))}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={handleAddTime}
                                                                className="w-full"
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Add Time
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label>Start Date *</Label>
                                                            <Popover>
                                                                <PopoverTrigger asChild>
                                                                    <Button
                                                                        variant="outline"
                                                                        className="w-full justify-start text-left font-normal"
                                                                    >
                                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                                        {format(formData.startDate, 'PPP')}
                                                                    </Button>
                                                                </PopoverTrigger>
                                                                <PopoverContent className="w-auto p-0">
                                                                    <Calendar
                                                                        mode="single"
                                                                        selected={formData.startDate}
                                                                        onSelect={(date) =>
                                                                            date &&
                                                                            setFormData({ ...formData, startDate: date })
                                                                        }
                                                                    />
                                                                </PopoverContent>
                                                            </Popover>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>End Date (Optional)</Label>
                                                            <Popover>
                                                                <PopoverTrigger asChild>
                                                                    <Button
                                                                        variant="outline"
                                                                        className="w-full justify-start text-left font-normal"
                                                                    >
                                                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                                                        {formData.endDate
                                                                            ? format(formData.endDate, 'PPP')
                                                                            : 'No end date'}
                                                                    </Button>
                                                                </PopoverTrigger>
                                                                <PopoverContent className="w-auto p-0">
                                                                    <Calendar
                                                                        mode="single"
                                                                        selected={formData.endDate}
                                                                        onSelect={(date) =>
                                                                            setFormData({ ...formData, endDate: date })
                                                                        }
                                                                    />
                                                                </PopoverContent>
                                                            </Popover>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label>Specific Days (Optional)</Label>
                                                        <div className="flex gap-2">
                                                            {daysOfWeekNames.map((day, index) => (
                                                                <Button
                                                                    key={index}
                                                                    variant={
                                                                        formData.daysOfWeek.includes(index)
                                                                            ? 'default'
                                                                            : 'outline'
                                                                    }
                                                                    size="sm"
                                                                    onClick={() => toggleDayOfWeek(index)}
                                                                    className="flex-1"
                                                                >
                                                                    {day}
                                                                </Button>
                                                            ))}
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            Leave empty for daily reminders
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center space-x-2">
                                                        <Switch
                                                            id="with-food"
                                                            checked={formData.withFood}
                                                            onCheckedChange={(checked) =>
                                                                setFormData({ ...formData, withFood: checked })
                                                            }
                                                        />
                                                        <Label htmlFor="with-food">Take with food</Label>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="notes">Notes (Optional)</Label>
                                                        <Input
                                                            id="notes"
                                                            placeholder="e.g., Take after breakfast"
                                                            value={formData.notes}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, notes: e.target.value })
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => {
                                                            setIsAddDialogOpen(false);
                                                            resetForm();
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button onClick={handleAddReminder}>Add Reminder</Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <ScrollArea className="h-[500px] pr-4">
                                        {reminders.length === 0 ? (
                                            <div className="text-center py-12">
                                                <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">No Reminders Yet</h3>
                                                <p className="text-muted-foreground mb-4">
                                                    Start by adding your first medication reminder.
                                                </p>
                                                <Button onClick={() => setIsAddDialogOpen(true)}>
                                                    <Plus className="w-4 h-4 mr-2" />
                                                    Add Your First Reminder
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {reminders.map((reminder) => (
                                                    <Card key={reminder.id} className="border-2">
                                                        <CardContent className="p-4">
                                                            <div className="flex justify-between items-start mb-3">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <h4 className="font-semibold text-lg">
                                                                            {reminder.medicineName}
                                                                        </h4>
                                                                        <Badge
                                                                            variant={
                                                                                reminder.active ? 'default' : 'secondary'
                                                                            }
                                                                        >
                                                                            {reminder.active ? 'Active' : 'Inactive'}
                                                                        </Badge>
                                                                    </div>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {reminder.dosage} - {reminder.frequency}
                                                                    </p>
                                                                </div>
                                                                <div className="flex gap-2">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => handleToggleActive(reminder.id)}
                                                                    >
                                                                        {reminder.active ? (
                                                                            <XCircle className="w-4 h-4" />
                                                                        ) : (
                                                                            <CheckCircle2 className="w-4 h-4" />
                                                                        )}
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => handleRemoveReminder(reminder.id)}
                                                                        className="text-destructive hover:text-destructive"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-2">
                                                                <div className="flex flex-wrap gap-2">
                                                                    {reminder.times.map((time, idx) => (
                                                                        <Badge
                                                                            key={idx}
                                                                            variant="outline"
                                                                            className="text-sm"
                                                                        >
                                                                            <Clock className="w-3 h-3 mr-1" />
                                                                            {time}
                                                                        </Badge>
                                                                    ))}
                                                                </div>

                                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                    <CalendarIcon className="w-4 h-4" />
                                                                    <span>
                                                                        From {reminder.startDate}
                                                                        {reminder.endDate && ` to ${reminder.endDate}`}
                                                                    </span>
                                                                </div>

                                                                {reminder.daysOfWeek && reminder.daysOfWeek.length > 0 && (
                                                                    <div className="flex gap-1">
                                                                        {reminder.daysOfWeek.map((day) => (
                                                                            <Badge key={day} variant="secondary" className="text-xs">
                                                                                {daysOfWeekNames[day]}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {reminder.withFood && (
                                                                    <Badge variant="secondary" className="text-xs">
                                                                        Take with food
                                                                    </Badge>
                                                                )}

                                                                {reminder.notes && (
                                                                    <p className="text-sm text-muted-foreground italic mt-2">
                                                                        {reminder.notes}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </ScrollArea>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Upcoming Tab */}
                        <TabsContent value="upcoming" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="w-5 h-5" />
                                        Upcoming Reminders (Next 24 Hours)
                                    </CardTitle>
                                    <CardDescription>
                                        Medications you need to take in the next 24 hours
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ScrollArea className="h-[500px]">
                                        {upcomingReminders.length === 0 ? (
                                            <div className="text-center py-12">
                                                <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">
                                                    No Upcoming Reminders
                                                </h3>
                                                <p className="text-muted-foreground">
                                                    You're all caught up for the next 24 hours!
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {upcomingReminders.map(({ reminder, log }) => (
                                                    <Card key={log.id} className="border-2">
                                                        <CardContent className="p-4">
                                                            <div className="flex justify-between items-start">
                                                                <div className="flex-1">
                                                                    <h4 className="font-semibold text-lg mb-1">
                                                                        {reminder.medicineName}
                                                                    </h4>
                                                                    <p className="text-sm text-muted-foreground mb-2">
                                                                        {reminder.dosage}
                                                                    </p>
                                                                    <div className="flex items-center gap-2 text-sm">
                                                                        <Clock className="w-4 h-4 text-blue-500" />
                                                                        <span className="font-medium">
                                                                            {format(
                                                                                new Date(log.scheduledDateTime),
                                                                                'MMM dd, yyyy - hh:mm a'
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                    {reminder.withFood && (
                                                                        <Badge variant="secondary" className="text-xs mt-2">
                                                                            Take with food
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <Badge variant="outline">Pending</Badge>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </ScrollArea>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </section>
    );
}
