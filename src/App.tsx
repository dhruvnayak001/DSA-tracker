import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { Layout } from '@/components/layouts/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { QuestionBank } from '@/pages/QuestionBank';
import { RevisionQueue } from '@/pages/RevisionQueue';
import { Analytics } from '@/pages/Analytics';
import { MistakeIntelligence } from '@/pages/MistakeIntelligence';
import { Settings } from '@/pages/Settings';
import { useQuestions } from '@/hooks/useQuestions';
import { useTheme } from '@/hooks/useTheme';
import { useStats } from '@/hooks/useStats';
import { resetAllData } from '@/services/storage';
import type { DSAQuestion } from '@/types/types';

// Version token — bump this string any time a forced data reset is needed
const DATA_VERSION = 'v2-user-clean';

const App: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const { stats, refresh: refreshStats } = useStats();
    const {
        questions,
        dueToday,
        addQuestion,
        updateQuestion,
        deleteQuestion,
        duplicateQuestion,
        markRevised,
        importQuestions,
        resetAll,
        refresh,
    } = useQuestions();

    const [addFormOpen, setAddFormOpen] = useState(false);

    // One-time forced reset: wipe any seeded/stale data from previous builds
    useEffect(() => {
        const stored = localStorage.getItem('dsa_data_version');
        if (stored !== DATA_VERSION) {
            resetAllData();
            localStorage.setItem('dsa_data_version', DATA_VERSION);
            refresh();
            refreshStats();
        }
    }, []);

    function handleMarkRevised(id: string) {
        markRevised(id);
        refreshStats();
    }

    function handleImport(qs: DSAQuestion[]) {
        importQuestions(qs);
        refreshStats();
    }

    function handleReset() {
        resetAll();
        refreshStats();
    }

    return (
        <Router>
            <Layout
                questions={questions}
                dueToday={dueToday}
                onAddQuestion={() => setAddFormOpen(true)}
            >
                <Routes>
                    <Route
                        path="/"
                        element={<Dashboard questions={questions} dueToday={dueToday} stats={stats} />}
                    />
                    <Route
                        path="/questions"
                        element={
                            <QuestionBank
                                questions={questions}
                                onAdd={addQuestion}
                                onUpdate={updateQuestion}
                                onDelete={deleteQuestion}
                                onDuplicate={duplicateQuestion}
                                onMarkRevised={handleMarkRevised}
                                addFormOpen={addFormOpen}
                                setAddFormOpen={setAddFormOpen}
                            />
                        }
                    />
                    <Route
                        path="/revision"
                        element={
                            <RevisionQueue
                                dueToday={dueToday}
                                allQuestions={questions}
                                onMarkRevised={handleMarkRevised}
                            />
                        }
                    />
                    <Route
                        path="/analytics"
                        element={<Analytics questions={questions} />}
                    />
                    <Route
                        path="/mistakes"
                        element={<MistakeIntelligence questions={questions} />}
                    />
                    <Route
                        path="/settings"
                        element={
                            <Settings
                                theme={theme}
                                onToggleTheme={toggleTheme}
                                questionCount={questions.length}
                                onImport={handleImport}
                                onReset={handleReset}
                            />
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Layout>
            <Toaster position="bottom-right" richColors />
        </Router>
    );
};

export default App;
