import React from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Roadmap } from '../types';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  roadmap: Roadmap | null;
  onClose: () => void;
  onConfirmDelete: (roadmapId: string) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  roadmap,
  onClose,
  onConfirmDelete,
}) => {
  if (!isOpen || !roadmap) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Delete Learning Roadmap
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Confirm roadmap removal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              Are you sure you want to delete <strong className="font-semibold text-zinc-900 dark:text-zinc-100">"{roadmap.topic}"</strong>?
              This will permanently delete this plan, its {roadmap.stages?.length || 0} stages, and all task completion progress.
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-xs space-y-1.5">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Target Level:</span>
              <span className="font-semibold capitalize text-zinc-900 dark:text-zinc-200">
                {roadmap.targetLevel}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Daily Target:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                {roadmap.dailyMinutesTarget} mins / day
              </span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Stages:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                {roadmap.stages?.length || 0} stages
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-4 bg-zinc-50 dark:bg-zinc-900/80 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-delete-roadmap"
            type="button"
            onClick={() => {
              onConfirmDelete(roadmap.id);
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl transition-colors shadow-sm shadow-red-600/20"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Yes, Delete Roadmap</span>
          </button>
        </div>
      </div>
    </div>
  );
};
