import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, LogOut, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';

interface AccountMenuProps {
  user: User;
  syncStatus: string;
  onSignOut: () => void;
  /** Resolves true once the account is gone, false if the person backed out or it failed (the app shows why). */
  onDeleteAccount: () => Promise<boolean>;
}

/**
 * The signed-in account control in the header: sign out, delete account, and the legal pages.
 * Account deletion lives here so it is easy to find, as app stores require.
 */
export const AccountMenu: React.FC<AccountMenuProps> = ({ user, syncStatus, onSignOut, onDeleteAccount }) => {
  const [open, setOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the menu on an outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Escape also closes the delete confirmation, unless a deletion is already running
  useEffect(() => {
    if (!confirmingDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) setConfirmingDelete(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmingDelete, deleting]);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      const deleted = await onDeleteAccount();
      if (deleted) setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const itemClass =
    'w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm rounded-md hover:bg-slate-100 dark:hover:bg-white/5 transition-colors';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={syncStatus}
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
      >
        <span className="hidden sm:inline max-w-[140px] truncate">{user.displayName ?? 'Account'}</span>
        <span className="sm:hidden">Account</span>
        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121821] p-1.5 shadow-xl z-50"
        >
          <div className="px-3 py-2 border-b border-slate-100 dark:border-white/8 mb-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {user.displayName ?? 'Signed in'}
            </p>
            {user.email && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{syncStatus}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className={`${itemClass} text-slate-700 dark:text-slate-200`}
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setConfirmingDelete(true);
            }}
            className={`${itemClass} text-rose-600 dark:text-rose-400`}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            Delete Account…
          </button>
          <div className="border-t border-slate-100 dark:border-white/8 mt-1 pt-1 flex gap-3 px-3 py-2 text-xs">
            <a href="/privacy.html" className="text-slate-500 dark:text-slate-400 hover:underline">
              Privacy Policy
            </a>
            <a href="/terms.html" className="text-slate-500 dark:text-slate-400 hover:underline">
              Terms of Use
            </a>
          </div>
        </div>
      )}

      {confirmingDelete &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => {
              if (!deleting) setConfirmingDelete(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-account-title"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121821] p-6 space-y-4"
            >
              <h2
                id="delete-account-title"
                className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Delete your account?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                This permanently deletes your Courtline account and everything saved to it: your watchlist, saved
                comparisons and settings. Google will ask you to confirm it&apos;s you. This can&apos;t be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-[44px] px-4 rounded-lg border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleConfirmDelete()}
                  className="min-h-[44px] px-4 rounded-lg bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting…' : 'Delete Account'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
