import { useState, useCallback, useEffect } from 'react';
import type { DSAQuestion, QuestionFormData } from '@/types/types';
import {
    getQuestions,
    saveQuestions,
    addQuestion as storageAdd,
    updateQuestion as storageUpdate,
    deleteQuestion as storageDelete,
    duplicateQuestion as storageDuplicate,
    markRevised as storageMarkRevised,
} from '@/services/storage';
import { generateId, calculateNextRevision, todayISO } from '@/utils/helpers';
import { toast } from 'sonner';

export function useQuestions() {
    const [questions, setQuestions] = useState<DSAQuestion[]>(() => getQuestions());

    const refresh = useCallback(() => {
        setQuestions(getQuestions());
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const addQuestion = useCallback(
        (data: QuestionFormData): boolean => {
            const existing = getQuestions();
            const isDuplicate = existing.some(
                (q) =>
                    q.name.toLowerCase() === data.name.toLowerCase() ||
                    (data.url && q.url === data.url)
            );
            if (isDuplicate) {
                toast.error('Duplicate question detected!', {
                    description: 'A question with this name or URL already exists.',
                });
                return false;
            }

            const newQ: DSAQuestion = {
                ...data,
                id: generateId(),
                nextRevision: calculateNextRevision(data.confidence, data.lastRevised),
                revisionHistory: data.lastRevised
                    ? [{ date: data.lastRevised, confidence: data.confidence }]
                    : [],
                createdAt: new Date().toISOString(),
                xpEarned: 0,
            };
            storageAdd(newQ);
            setQuestions(getQuestions());
            toast.success('Question added!', { description: `"${newQ.name}" has been tracked.` });
            return true;
        },
        []
    );

    const updateQuestion = useCallback((updated: DSAQuestion) => {
        storageUpdate(updated);
        setQuestions(getQuestions());
        toast.success('Question updated!');
    }, []);

    const deleteQuestion = useCallback((id: string, name: string) => {
        storageDelete(id);
        setQuestions(getQuestions());
        toast.success('Question deleted', { description: `"${name}" has been removed.` });
    }, []);

    const duplicateQuestion = useCallback((id: string) => {
        const copy = storageDuplicate(id);
        if (copy) {
            setQuestions(getQuestions());
            toast.success('Question duplicated!');
        }
    }, []);

    const markRevised = useCallback((id: string, newConfidence?: number) => {
        storageMarkRevised(id, newConfidence);
        setQuestions(getQuestions());
        toast.success('Marked as revised! 🎉', { description: 'Next revision date updated.' });
    }, []);

    const importQuestions = useCallback((qs: DSAQuestion[]) => {
        saveQuestions(qs);
        setQuestions(getQuestions());
    }, []);

    const resetAll = useCallback(() => {
        const emptyArr: DSAQuestion[] = [];
        saveQuestions(emptyArr);
        setQuestions([]);
    }, []);

    const todayStr = todayISO();
    const dueToday = questions.filter((q) => {
        const next = new Date(q.nextRevision);
        const today = new Date(todayStr);
        return next <= today;
    });

    return {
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
    };
}
