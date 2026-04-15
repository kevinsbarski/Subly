// src/hooks/useEditMode.ts — Edit mode state for screenshot selection
import { useState, useCallback } from 'react';
import { deleteScreenshot } from '@/services/screenshotService';
import { strings } from '@/constants/strings';

export function useEditMode(onComplete: () => void, showToast: (msg: string, type: 'success' | 'error') => void) {
  const [editMode, setEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback((ids: string[]) => {
    setSelectedIds(new Set(ids));
  }, []);

  const deleteSelected = useCallback(async () => {
    try {
      for (const id of selectedIds) await deleteScreenshot(id);
      showToast(strings.deletedScreenshots(selectedIds.size), 'success');
    } catch {
      showToast(strings.failedToDelete, 'error');
    } finally {
      setSelectedIds(new Set());
      setEditMode(false);
      onComplete();
    }
  }, [selectedIds, showToast, onComplete]);

  const exitEdit = useCallback(() => {
    setEditMode(false);
    setSelectedIds(new Set());
  }, []);

  const enterEdit = useCallback(() => setEditMode(true), []);

  return { editMode, selectedIds, toggleSelect, selectAll, deleteSelected, exitEdit, enterEdit };
}
