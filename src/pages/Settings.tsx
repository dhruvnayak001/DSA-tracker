import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Download, Upload, Trash2, Database, Palette, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { exportData, importData, resetAllData } from '@/services/storage';
import { toast } from 'sonner';
import type { DSAQuestion } from '@/types/types';

interface SettingsProps {
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
    questionCount: number;
    onImport: (questions: DSAQuestion[]) => void;
    onReset: () => void;
}

function SettingSection({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
    return (
        <Card className="border-border/50 shadow-card">
            <CardHeader className="pb-3 pt-4 px-5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-balance">
                    <Icon className="w-4 h-4 text-primary" />
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-4">
                {children}
            </CardContent>
        </Card>
    );
}

export function Settings({ theme, onToggleTheme, questionCount, onImport, onReset }: SettingsProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importing, setImporting] = useState(false);

    function handleExport() {
        const json = exportData();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dsa-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Data exported successfully!', { description: 'Your backup file has been downloaded.' });
    }

    function handleImportClick() {
        fileInputRef.current?.click();
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setImporting(true);
        const reader = new FileReader();
        reader.onload = (ev) => {
            const content = ev.target?.result as string;
            const success = importData(content);
            if (success) {
                try {
                    const parsed = JSON.parse(content);
                    if (Array.isArray(parsed.questions)) {
                        onImport(parsed.questions);
                    }
                } catch { /* noop */ }
                toast.success('Data imported!', { description: 'Your questions have been restored.' });
            } else {
                toast.error('Import failed', { description: 'Invalid file format. Please use a valid backup file.' });
            }
            setImporting(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        };
        reader.readAsText(file);
    }

    function handleReset() {
        resetAllData();
        onReset();
        toast.success('All data reset', { description: 'Your tracker has been cleared.' });
    }

    return (
        <div className="max-w-2xl space-y-4">
            {/* Appearance */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
                <SettingSection title="Appearance" icon={Palette}>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {theme === 'dark' ? (
                                <Moon className="w-4 h-4 text-primary" />
                            ) : (
                                <Sun className="w-4 h-4 text-warning" />
                            )}
                            <div>
                                <Label className="text-sm font-medium">
                                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                                </Label>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Theme is saved automatically
                                </p>
                            </div>
                        </div>
                        <Switch
                            checked={theme === 'dark'}
                            onCheckedChange={onToggleTheme}
                        />
                    </div>
                </SettingSection>
            </motion.div>

            {/* Data Backup */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <SettingSection title="Data Backup" icon={Database}>
                    <div className="flex items-center justify-between gap-4 p-3 bg-muted/30 rounded-lg">
                        <div>
                            <p className="text-sm font-medium text-foreground">Current Data</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {questionCount} question{questionCount !== 1 ? 's' : ''} tracked · Stored in localStorage
                            </p>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-success shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <p className="text-xs font-medium text-foreground">Export Data</p>
                            <p className="text-xs text-muted-foreground text-pretty">
                                Download all your questions, settings, and stats as a JSON backup file.
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleExport}
                                disabled={questionCount === 0}
                                className="gap-2 h-9"
                            >
                                <Download className="w-3.5 h-3.5" />
                                Export JSON
                            </Button>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-medium text-foreground">Import Data</p>
                            <p className="text-xs text-muted-foreground text-pretty">
                                Restore from a previously exported backup file. This merges with existing data.
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleImportClick}
                                disabled={importing}
                                className="gap-2 h-9"
                            >
                                <Upload className="w-3.5 h-3.5" />
                                {importing ? 'Importing...' : 'Import JSON'}
                            </Button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>
                </SettingSection>
            </motion.div>

            {/* Danger Zone */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <SettingSection title="Danger Zone" icon={Shield}>
                    <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg space-y-3">
                        <div>
                            <p className="text-sm font-semibold text-destructive">Reset All Data</p>
                            <p className="text-xs text-muted-foreground mt-1 text-pretty">
                                This will permanently delete all {questionCount} tracked questions, your stats, streaks, and achievements. This action cannot be undone.
                            </p>
                        </div>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm" className="gap-2 h-9 border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Reset All Data
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription className="text-pretty">
                                        This will permanently delete all <strong>{questionCount} questions</strong>, your revision history, streaks, and achievements. We strongly recommend exporting your data first.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={handleReset}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        Yes, Reset Everything
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </SettingSection>
            </motion.div>

            {/* About */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-border/50 shadow-card">
                    <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
                                <span className="text-lg">⚡</span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-foreground">DSA Revision Tracker Pro</p>
                                <p className="text-xs text-muted-foreground mt-0.5 text-pretty">
                                    Never Forget a DSA Problem Again. Built with React, Tailwind CSS, and Framer Motion.
                                    Uses spaced repetition to help you build long-term retention of DSA concepts.
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                    {['React', 'TypeScript', 'Tailwind', 'Chart.js', 'Framer Motion'].map((t) => (
                                        <span key={t} className="px-2 py-0.5 bg-muted text-muted-foreground text-[10px] rounded-full">{t}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}

