"use client";
import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Copy, Check, Shield, Lock, AlertCircle } from 'lucide-react';
import { sessionManager, SessionData } from '@/lib/session';
import { apiService, ApiKey as BackendApiKey } from '@/lib/apiService';
import { EmptyState } from '@/components/EmptyState';

// WebGuard type for display
interface WebGuard {
  id: string;
  referenceKey: string;
  title: string;
  message: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export default function DashboardPage() {
  const [session, setSession] = useState<SessionData | null>(null);
  const [guards, setGuards] = useState<WebGuard[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGuard, setEditingGuard] = useState<WebGuard | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Deletion Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingGuard, setDeletingGuard] = useState<WebGuard | null>(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');

  const [formData, setFormData] = useState({
    referenceKey: '',
    title: '',
    message: '',
    status: 'Active' as 'Active' | 'Inactive'
  });

  useEffect(() => {
    // Wrap in setTimeout to avoid synchronous state update warning during hydration
    const timer = setTimeout(() => {
      const currentSession = sessionManager.get();
      setSession(currentSession);
      if (currentSession?.user?.id) {
        loadGuards(currentSession.user.id);
      } else {
        setLoading(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const loadGuards = async (userId: string) => {
    setLoading(true);
    try {
      const tokens = await apiService.getAllTokens(userId);
      // Map backend tokens to frontend WebGuard format
      const mappedGuards: WebGuard[] = tokens.map((token: BackendApiKey) => ({
        id: token.id,
        referenceKey: token.fireApiKey,
        title: token.title,
        message: token.description || '',
        status: token.status as 'Active' | 'Inactive',
        createdAt: token.createdAt
      }));
      setGuards(mappedGuards);
    } catch (error) {
      console.error('Failed to load Web Guards:', error);
      setGuards([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (guard?: WebGuard) => {
    if (guard) {
      setEditingGuard(guard);
      setFormData({
        referenceKey: guard.referenceKey,
        title: guard.title,
        message: guard.message,
        status: guard.status
      });
    } else {
      setEditingGuard(null);
      setFormData({
        referenceKey: '',
        title: '',
        message: '',
        status: 'Active'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingGuard(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;

    try {
      if (editingGuard) {
        await apiService.updateToken(editingGuard.id, {
          // Only send fireApiKey if user explicitly changed/provided it, otherwise backend keeps existing or auto-generates on create
          ...(formData.referenceKey && { fireApiKey: formData.referenceKey }),
          title: formData.title,
          description: formData.message,
          status: formData.status,
        });
      } else {
        await apiService.createToken({
          userId: session.user.id,
          // If empty, don't send it so backend auto-generates
          ...(formData.referenceKey ? { fireApiKey: formData.referenceKey } : {}),
          title: formData.title,
          description: formData.message,
          status: formData.status,
        });
      }

      await loadGuards(session.user.id);
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save Web Guard:', error);
      alert('Failed to save Web Guard. Please try again.');
    }
  };

  const handleDelete = (guard: WebGuard) => {
    setDeletingGuard(guard);
    setDeleteConfirmInput('');
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deleteConfirmInput !== 'DELETE') return;
    if (!session?.user?.id || !deletingGuard) return;

    try {
      await apiService.deleteToken(deletingGuard.id);
      await loadGuards(session.user.id);
      setShowDeleteModal(false);
      setDeletingGuard(null);
    } catch (error) {
      console.error('Failed to delete Web Guard:', error);
      alert('Failed to delete Web Guard. Please try again.');
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!session) {
    /* Ideally show a loading or redirect, but for now we wait for hydration/effect */
    if (loading) return <div className="text-center py-12 text-muted-foreground">Loading session...</div>;
    /* If not loading and no session, user might need to login */
    return <div className="text-center py-12 text-muted-foreground">Please log in to view your dashboard.</div>;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-wider">
            WebGuard Management Dashboard
          </p>
          <p className="text-sm text-muted-foreground">
            Protect your work. Manage your Web Guard alerts for client projects.
          </p>
        </div>
        {!loading && guards.length === 0 && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
            style={{ boxShadow: 'var(--shadow-btn)' }}
          >
            <Shield className="w-4 h-4" />
            Create Guard
          </button>
        )}
      </div>

      {/* Web Guards List or Empty State */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading Web Guards...</div>
      ) : guards.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No Web Guards yet"
          description="Create your first Web Guard to ensure you get paid for your hard work by managing client access."
          actionLabel="Create Web Guard"
          onAction={() => handleOpenModal()}
        />
      ) : (
        <div className="grid gap-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Your Active Guards
            </h2>
            {guards.length === 0 && (
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                New Guard
              </button>
            )}
          </div>
          {guards.map((guard) => (
            <div
              key={guard.id}
              className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
              style={{
                boxShadow: 'var(--shadow-one)',
                borderRadius: 'var(--radius)'
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  {/* Title and Status */}
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-foreground">{guard.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${guard.status === 'Active'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-destructive/10 text-destructive'
                        }`}
                    >
                      {guard.status === 'Active' ? (
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Protected
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Unprotected
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Reference Key */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Integration Key (FireAPI Key)</label>
                    <div className="flex items-center gap-2">
                      <code className="px-3 py-1.5 bg-muted text-sm font-mono rounded border border-border">
                        {guard.referenceKey}
                      </code>
                      <button
                        onClick={() => handleCopy(guard.referenceKey, guard.id)}
                        className="p-1.5 hover:bg-accent rounded transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedId === guard.id ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="pt-2 border-t border-border/50">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1">Owner Message</label>
                    <p className="text-sm text-foreground bg-accent/10 p-2 rounded italic">"{guard.message}"</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenModal(guard)}
                    className="p-2 hover:bg-accent rounded-lg transition-colors"
                    title="Edit Guard"
                  >
                    <Edit2 className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => handleDelete(guard)}
                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                    title="Delete Guard"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className="bg-card border border-border rounded-lg p-8 w-full max-w-lg"
            style={{
              boxShadow: 'var(--shadow-two)',
              borderRadius: 'var(--radius)'
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground leading-tight">
                  {editingGuard ? 'Configure Web Guard' : 'Create New Web Guard'}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">Set up protection for your website projects.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Guard Identifier (FireAPI Key)
                  </label>
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="text"
                      value={formData.referenceKey}
                      onChange={(e) => setFormData({ ...formData, referenceKey: e.target.value })}
                      className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                      placeholder={editingGuard ? undefined : "(Optional) Auto-generate unique key"}
                    />
                    {!editingGuard && !formData.referenceKey && (
                      <p className="text-[11px] text-muted-foreground ml-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Leave blank to auto-generate a secure protector key.
                      </p>
                    )}
                    {editingGuard && (
                      <p className="text-[11px] text-destructive ml-1">Warning: Changing this key will disconnect your existing protection.</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Internal Project Name
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="E.g., Client Portfolio Site"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Owner Alert Message
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none min-h-[100px]"
                    placeholder="E.g., Website access restricted due to pending payment. Please contact your developer."
                    rows={3}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1.5 ml-1">This message will be displayed full-screen to the owner when the guard is active.</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Protection Status
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: 'Active' })}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${formData.status === 'Active'
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-background border-border text-muted-foreground hover:bg-accent'
                        }`}
                    >
                      <Lock className="w-4 h-4" /> Active (Locked)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: 'Inactive' })}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${formData.status === 'Inactive'
                        ? 'bg-destructive/10 border-destructive text-destructive'
                        : 'bg-background border-border text-muted-foreground hover:bg-accent'
                        }`}
                    >
                      <AlertCircle className="w-4 h-4" /> Inactive (Unlocked)
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-3 bg-secondary text-secondary-foreground rounded-xl hover:bg-secondary/80 transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all font-bold shadow-lg shadow-primary/20"
                >
                  {editingGuard ? 'Update Guard' : 'Deploy Guard'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Deletion Modal */}
      {showDeleteModal && deletingGuard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className="bg-card border border-border rounded-lg p-8 w-full max-w-md animate-in zoom-in-95 duration-200"
            style={{
              boxShadow: 'var(--shadow-two)',
              borderRadius: 'var(--radius)'
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              <h2 className="text-xl font-bold text-foreground leading-tight">
                Delete Web Guard?
              </h2>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You are about to delete the guard for <span className="font-bold text-foreground tracking-tight">"{deletingGuard.title}"</span>.
                This will permanently remove protection from your site.
              </p>

              <div className="bg-destructive/5 border border-destructive/10 p-3 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-[11px] text-destructive leading-normal">
                  Warning: Any project still using this Integration Key will lose its payment gate functionality immediately.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  To confirm, type <span className="text-destructive">DELETE</span> below
                </label>
                <input
                  type="text"
                  value={deleteConfirmInput}
                  onChange={(e) => setDeleteConfirmInput(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-input rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-destructive/20 transition-all font-mono text-center text-sm"
                  placeholder="Type DELETE here"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletingGuard(null);
                  }}
                  className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deleteConfirmInput !== 'DELETE'}
                  className="flex-1 px-4 py-2 bg-destructive text-white rounded-lg hover:bg-destructive/90 transition-all font-bold shadow-lg shadow-destructive/10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
