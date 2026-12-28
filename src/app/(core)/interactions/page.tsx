'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
    AlertTriangle,
    Pill,
    Plus,
    Trash2,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Calendar,
    Search,
    Info,
    Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { Medication } from '@/lib/types/database.types';
import type { DrugInteraction, InteractionCheckResult } from '@/lib/types/interaction.types';

export default function InteractionsPage() {
    const [currentMedicines, setCurrentMedicines] = useState<Medication[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newMedicineName, setNewMedicineName] = useState('');
    const [newMedicineDosage, setNewMedicineDosage] = useState('');
    const [newMedicineUnit, setNewMedicineUnit] = useState('mg');
    const [newMedicineInstructions, setNewMedicineInstructions] = useState('');
    const [checkMedicineName, setCheckMedicineName] = useState('');
    const [interactionResult, setInteractionResult] = useState<InteractionCheckResult | null>(null);
    const [isChecking, setIsChecking] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const supabase = useMemo(() => createClient(), []);

    const loadMedications = useCallback(async () => {
        try {
            setIsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error('Please log in to view your medications');
                setIsLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('medications')
                .select('*')
                .eq('user_id', user.id)
                .order('name', { ascending: true });

            if (error) throw error;

            setCurrentMedicines(data || []);
        } catch (error) {
            console.error('Error loading medications:', error);
            toast.error('Failed to load medications');
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    // Load user's medications from Supabase
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch updates state after the request resolves
        loadMedications();
    }, [loadMedications]);

    const handleAddMedicine = async () => {
        if (!newMedicineName || !newMedicineDosage) {
            toast.error('Please fill in required fields (name and dosage)');
            return;
        }

        try {
            // First check for interactions
            const response = await fetch('/api/interactions/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ drugName: newMedicineName }),
            });

            const { data: checkResult } = await response.json();

            if (checkResult && checkResult.stats.critical > 0) {
                toast.error(
                    `⚠️ Critical interaction detected! Found ${checkResult.stats.critical} critical interaction(s). Please consult your doctor.`
                );
                setInteractionResult(checkResult);
                return;
            }

            if (checkResult && checkResult.stats.moderate > 0) {
                toast.warning(
                    `⚠️ Found ${checkResult.stats.moderate} moderate interaction(s). Review recommended.`
                );
            }

            // Add medication to database
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                toast.error('Please log in to add medications');
                return;
            }

            const { data, error } = await supabase
                .from('medications')
                .insert({
                    user_id: user.id,
                    name: newMedicineName,
                    dosage: newMedicineDosage,
                    dosage_unit: newMedicineUnit,
                    instructions: newMedicineInstructions || null,
                    stock_quantity: 0,
                })
                .select()
                .single();

            if (error) throw error;

            setCurrentMedicines([...currentMedicines, data]);
            setNewMedicineName('');
            setNewMedicineDosage('');
            setNewMedicineUnit('mg');
            setNewMedicineInstructions('');
            setIsAddDialogOpen(false);
            toast.success('Medication added successfully');
        } catch (error) {
            console.error('Error adding medication:', error);
            toast.error('Failed to add medication');
        }
    };

    const handleRemoveMedicine = async (id: string) => {
        try {
            const { error } = await supabase
                .from('medications')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setCurrentMedicines(currentMedicines.filter(med => med.id !== id));
            toast.success('Medication removed');
        } catch (error) {
            console.error('Error removing medication:', error);
            toast.error('Failed to remove medication');
        }
    };

    const handleCheckInteraction = async () => {
        if (!checkMedicineName) {
            toast.error('Please enter a medicine name');
            return;
        }

        try {
            setIsChecking(true);
            const response = await fetch('/api/interactions/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ drugName: checkMedicineName }),
            });

            const { data, error } = await response.json();

            if (error) {
                toast.error(error);
                return;
            }

            setInteractionResult(data);
        } catch (error) {
            console.error('Error checking interactions:', error);
            toast.error('Failed to check interactions');
        } finally {
            setIsChecking(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical':
                return 'bg-red-100 text-red-800 border-red-300';
            case 'moderate':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'mild':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'critical':
                return <XCircle className="w-5 h-5" />;
            case 'moderate':
                return <AlertCircle className="w-5 h-5" />;
            case 'mild':
                return <Info className="w-5 h-5" />;
            default:
                return <AlertTriangle className="w-5 h-5" />;
        }
    };

    const filteredMedicines = currentMedicines.filter(med =>
        med.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section className="h-full flex flex-col mx-auto w-full overflow-hidden">
            {/* Header */}
            <header className="flex h-16 shrink-0 items-center gap-2 justify-between px-4 relative border-b">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <h3 className="font-bold text-xl">Drug Interactions</h3>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Info Banner */}
                    <Alert className="bg-blue-50 border-blue-200">
                        <AlertCircle className="h-4 w-4 text-blue-600" />
                        <div className="ml-2">
                            <h4 className="font-semibold text-blue-900">Important Notice</h4>
                            <p className="text-sm text-blue-800 mt-1">
                                This tool provides general information about drug interactions. Always consult with your
                                healthcare provider before starting, stopping, or changing any medication.
                            </p>
                        </div>
                    </Alert>

                    <Tabs defaultValue="current" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="current">Current Medications</TabsTrigger>
                            <TabsTrigger value="check">Check Interactions</TabsTrigger>
                        </TabsList>

                        {/* Current Medications Tab */}
                        <TabsContent value="current" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <Pill className="w-5 h-5" />
                                                Your Medications
                                            </CardTitle>
                                            <CardDescription>
                                                Manage your current medications and prescriptions
                                            </CardDescription>
                                        </div>
                                        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button>
                                                    <Plus className="w-4 h-4 mr-2" />
                                                    Add Medicine
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Add New Medicine</DialogTitle>
                                                    <DialogDescription>
                                                        Enter the details of the medicine you want to add. We&apos;ll check for
                                                        interactions with your current medications.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="medicine-name">Medicine Name *</Label>
                                                        <Input
                                                            id="medicine-name"
                                                            placeholder="e.g., Ibuprofen"
                                                            value={newMedicineName}
                                                            onChange={(e) => setNewMedicineName(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="dosage">Dosage *</Label>
                                                        <Input
                                                            id="dosage"
                                                            placeholder="e.g., 400mg"
                                                            value={newMedicineDosage}
                                                            onChange={(e) => setNewMedicineDosage(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="unit">Unit *</Label>
                                                        <Input
                                                            id="unit"
                                                            placeholder="e.g., mg, ml, tablets"
                                                            value={newMedicineUnit}
                                                            onChange={(e) => setNewMedicineUnit(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="instructions">Instructions (Optional)</Label>
                                                        <Input
                                                            id="instructions"
                                                            placeholder="e.g., Take with food"
                                                            value={newMedicineInstructions}
                                                            onChange={(e) => setNewMedicineInstructions(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                                                        Cancel
                                                    </Button>
                                                    <Button onClick={handleAddMedicine}>Add Medicine</Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {/* Search */}
                                    <div className="mb-4">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Search medications..."
                                                className="pl-10"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Medicine List */}
                                    <ScrollArea className="h-[400px] pr-4">
                                        {isLoading ? (
                                            <div className="text-center py-12">
                                                <Loader2 className="w-12 h-12 mx-auto text-muted-foreground mb-4 animate-spin" />
                                                <h3 className="text-lg font-semibold mb-2">Loading Medications</h3>
                                                <p className="text-muted-foreground">Please wait...</p>
                                            </div>
                                        ) : filteredMedicines.length === 0 ? (
                                            <div className="text-center py-12">
                                                <Pill className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                                <h3 className="text-lg font-semibold mb-2">No Medications Found</h3>
                                                <p className="text-muted-foreground mb-4">
                                                    {searchTerm
                                                        ? 'No medications match your search.'
                                                        : 'Start by adding your current medications.'}
                                                </p>
                                                {!searchTerm && (
                                                    <Button onClick={() => setIsAddDialogOpen(true)}>
                                                        <Plus className="w-4 h-4 mr-2" />
                                                        Add Your First Medicine
                                                    </Button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {filteredMedicines.map((medicine) => (
                                                    <Card key={medicine.id} className="border-2">
                                                        <CardContent className="p-4">
                                                            <div className="flex justify-between items-start">
                                                                <div className="flex-1">
                                                                    <h4 className="font-semibold text-lg mb-2">
                                                                        {medicine.name}
                                                                    </h4>
                                                                    <div className="space-y-1 text-sm text-muted-foreground">
                                                                        <div className="flex items-center gap-2">
                                                                            <Pill className="w-4 h-4" />
                                                                            <span>
                                                                                {medicine.dosage} {medicine.dosage_unit || ''}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2">
                                                                            <Calendar className="w-4 h-4" />
                                                                            <span>Added: {new Date(medicine.created_at).toLocaleDateString()}</span>
                                                                        </div>
                                                                        {medicine.instructions && (
                                                                            <div className="flex items-start gap-2 mt-2">
                                                                                <Info className="w-4 h-4 mt-0.5" />
                                                                                <span className="italic">{medicine.instructions}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleRemoveMedicine(medicine.id)}
                                                                    className="text-destructive hover:text-destructive"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </Button>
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

                        {/* Check Interactions Tab */}
                        <TabsContent value="check" className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5" />
                                        Check Drug Interactions
                                    </CardTitle>
                                    <CardDescription>
                                        Enter a medicine name to check for potential interactions with your current
                                        medications
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Input
                                                placeholder="Enter medicine name (e.g., Ibuprofen)"
                                                value={checkMedicineName}
                                                onChange={(e) => setCheckMedicineName(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleCheckInteraction();
                                                    }
                                                }}
                                            />
                                        </div>
                                        <Button onClick={handleCheckInteraction} disabled={isChecking}>
                                            {isChecking ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Checking...
                                                </>
                                            ) : (
                                                <>
                                                    <Search className="w-4 h-4 mr-2" />
                                                    Check
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    {/* Results */}
                                    {checkMedicineName && (
                                        <div className="mt-6">
                                            <h3 className="font-semibold text-lg mb-4">
                                                Interaction Results for &quot;{checkMedicineName}&quot;
                                            </h3>

                                            {!interactionResult || interactionResult.interactions.length === 0 ? (
                                                <Alert className="bg-green-50 border-green-200">
                                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                    <div className="ml-2">
                                                        <h4 className="font-semibold text-green-900">No Interactions Found</h4>
                                                        <p className="text-sm text-green-800 mt-1">
                                                            This medicine appears safe to use with your current medications.
                                                            However, always consult your healthcare provider before taking any
                                                            new medication.
                                                        </p>
                                                    </div>
                                                </Alert>
                                            ) : (
                                                <ScrollArea className="h-[400px]">
                                                    <div className="space-y-4 pr-4">
                                                        {interactionResult.interactions.map((interaction: DrugInteraction, index: number) => (
                                                            <Alert
                                                                key={index}
                                                                className={`${getSeverityColor(interaction.severity)} border-2`}
                                                            >
                                                                <div className="flex gap-3">
                                                                    {getSeverityIcon(interaction.severity)}
                                                                    <div className="flex-1">
                                                                        <div className="flex items-center gap-2 mb-2">
                                                                            <h4 className="font-semibold capitalize">
                                                                                {interaction.severity} Interaction
                                                                            </h4>
                                                                            <Badge
                                                                                variant="outline"
                                                                                className={getSeverityColor(interaction.severity)}
                                                                            >
                                                                                {interaction.drug1} + {interaction.drug2}
                                                                            </Badge>
                                                                        </div>
                                                                        {interaction.category && (
                                                                            <p className="text-xs mb-2 opacity-75">
                                                                                Category: {interaction.category}
                                                                            </p>
                                                                        )}
                                                                        <p className="text-sm mb-2">
                                                                            <strong>Description:</strong> {interaction.description}
                                                                        </p>
                                                                        <p className="text-sm">
                                                                            <strong>Recommendation:</strong>{' '}
                                                                            {interaction.recommendation}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </Alert>
                                                        ))}
                                                    </div>
                                                </ScrollArea>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Current Medications Summary */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Pill className="w-5 h-5" />
                                        Current Medications Summary
                                    </CardTitle>
                                    <CardDescription>
                                        These are the medications checked against
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {currentMedicines.length === 0 ? (
                                        <p className="text-muted-foreground text-center py-4">
                                            No medications added yet. Add your medications in the &quot;Current Medications&quot; tab.
                                        </p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {currentMedicines.map((medicine) => (
                                                <Badge key={medicine.id} variant="secondary" className="text-sm py-1 px-3">
                                                    {medicine.name} ({medicine.dosage})
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </section>
    );
}
