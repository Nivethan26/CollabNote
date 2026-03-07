// frontend/src/pages/NoteEditorPage.jsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  HiOutlineArrowLeft,
  HiOutlineTrash,
  HiOutlineMapPin,
  HiStar,
  HiOutlineStar,
  HiOutlineArchiveBox,
  HiOutlineUserPlus,
  HiOutlineXMark,
  HiOutlineClock,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';
import Sidebar from '../components/Sidebar';
import RichTextEditor from '../components/RichTextEditor';
import { noteService } from '../services/noteService';
import { folderService } from '../services/folderService';
import { useAuth } from '../context/AuthContext';

const NOTE_COLORS = [
  '#ffffff', '#fef3c7', '#dbeafe', '#d1fae5',
  '#fce7f3', '#ede9fe', '#fee2e2', '#f0fdf4',
];

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;
  const { loading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [color, setColor] = useState('#ffffff');
  const [folder, setFolder] = useState('');
  const [folders, setFolders] = useState([]);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [collabEmail, setCollabEmail] = useState('');
  const [collabRole, setCollabRole] = useState('viewer');
  const [collabError, setCollabError] = useState('');
  const [activityLogs, setActivityLogs] = useState([]);
  const [showActivity, setShowActivity] = useState(false);
  const [removeCollabError, setRemoveCollabError] = useState('');
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const autoSaveRef = useRef(null);

  // Load folders
  useEffect(() => {
    folderService
      .getFolders()
      .then(setFolders)
      .catch((err) => console.error('Failed to load folders:', err));
  }, []);

  // Load note by id
  useEffect(() => {
    if (isNew || authLoading) return;

    setLoading(true);
    setError('');

    noteService
      .getNoteById(id)
      .then((data) => {
        setNote(data);
        setTitle(data.title || '');
        setContent(data.content || '');
        setTags(data.tags || []);
        setColor(data.color || '#ffffff');
        setFolder(data.folder?._id || '');
        setLoading(false);
      })
      .catch((err) => {
        console.error(
          'getNoteById failed:',
          err?.response?.status,
          err?.response?.data || err?.message
        );
        setError(err?.response?.data?.message || 'Failed to load note');
        setLoading(false);
      });
  }, [id, isNew, authLoading]);


  /**
   * ✅ Auto-save debounce
   * IMPORTANT FIX:
   * - Don't autosave while loading
   * - Don't autosave until `note` is present
   * Otherwise route navigation / remount will wipe DB with empty payload.
   */
  useEffect(() => {
    if (isNew) return;
    if (loading) return;
    if (!note) return;

    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);

    autoSaveRef.current = setTimeout(() => {
      handleSave(true);
    }, 2000);

    return () => clearTimeout(autoSaveRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, tags, color, folder, isNew, loading, note]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isSaveShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's';

      if (!isSaveShortcut) return;

      e.preventDefault();

      if (loading || saving) return;

      handleSave(false);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, saving, title, content, tags, color, folder, id, isNew]);

  const handleSave = async (isAutoSave = false) => {
    if (!isAutoSave) setSaving(true);
    setError('');

    try {
      const payload = {
        title: title || 'Untitled Note',
        content,
        tags,
        color,
        folder: folder || null,
      };

      if (isNew) {
        const created = await noteService.createNote(payload);

        // Set state from created response
        setNote(created);
        setTitle(created.title || '');
        setContent(created.content || '');
        setTags(created.tags || []);
        setColor(created.color || '#ffffff');
        setFolder(created.folder?._id || '');

        if (!isAutoSave) {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }

        // Navigate to note URL
        navigate(`/notes/${created._id}`, { replace: true });
      } else {
        const updated = await noteService.updateNote(id, payload);
        setNote(updated);

        if (!isAutoSave) {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }
      }
    } catch (err) {
      console.error(
        'save failed:',
        err?.response?.status,
        err?.response?.data || err?.message
      );
      setError(err?.response?.data?.message || 'Failed to save note');
    } finally {
      if (!isAutoSave) setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || deleteLoading) return;

    setDeleteLoading(true);
    setError('');

    try {
      await noteService.deleteNote(id);
      setShowDeleteModal(false);
      navigate('/notes');
    } catch (err) {
      console.error('Delete error:', err?.response?.data || err?.message);
      setError(err?.response?.data?.message || 'Failed to delete note');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleTogglePin = async () => {
    if (!id || pinLoading) return;

    setPinLoading(true);
    setError('');

    try {
      const res = await noteService.togglePin(id);
      setNote((prev) => ({ ...prev, isPinned: res.isPinned }));
      setToastMessage(res.isPinned ? 'Note pinned' : 'Note unpinned');
      setTimeout(() => {
        setToastMessage('');
      }, 2000);
    } catch (err) {
      console.error('togglePin failed:', err?.response?.data || err?.message);
      setError('Failed to pin/unpin');
    } finally {
      setPinLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!id || favoriteLoading) return;

    setFavoriteLoading(true);
    setError('');

    try {
      const res = await noteService.toggleFavorite(id);
      setNote((prev) => ({ ...prev, isFavorite: res.isFavorite }));
      setToastMessage(res.isFavorite ? 'Added to favorites' : 'Removed from favorites');
      setTimeout(() => {
        setToastMessage('');
      }, 2000);
    } catch (err) {
      console.error('toggleFavorite failed:', err?.response?.data || err?.message);
      setError('Failed to favorite/unfavorite');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleToggleArchive = async () => {
    if (!id || archiveLoading) return;

    setArchiveLoading(true);
    setError('');

    try {
      const res = await noteService.toggleArchive(id);
      setNote((prev) => ({ ...prev, isArchived: res.isArchived }));
      setToastMessage(res.isArchived ? 'Note archived' : 'Note restored');
      setTimeout(() => {
        setToastMessage('');
      }, 2000);
    } catch (err) {
      console.error('toggleArchive failed:', err?.response?.data || err?.message);
      setError('Failed to archive/unarchive');
    } finally {
      setArchiveLoading(false);
    }
  };

  const addTag = (e) => {
    e.preventDefault();
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t]);
    setTagInput('');
  };

  const removeTag = (tag) => setTags((prev) => prev.filter((t) => t !== tag));

  const handleAddCollaborator = async (e) => {
    e.preventDefault();
    setCollabError('');
    try {
      const updated = await noteService.addCollaborator(id, collabEmail, collabRole);
      setNote((prev) => ({ ...prev, collaborators: updated }));
      setCollabEmail('');
    } catch (err) {
      setCollabError(err.response?.data?.message || 'Failed to add collaborator');
    }
  };

  const handleRemoveCollaborator = async (userId) => {
    setRemoveCollabError('');
    try {
      await noteService.removeCollaborator(id, userId);
      setNote((prev) => ({
        ...prev,
        collaborators: prev.collaborators.filter((c) => c.user._id !== userId),
      }));
    } catch (err) {
      console.error('remove collaborator failed:', err?.response?.data || err?.message);
      setRemoveCollabError('Failed to remove collaborator. Please try again.');
    }
  };

  const handleShowActivity = async () => {
    setShowActivity(true);
    try {
      const logs = await noteService.getActivityLogs(id);
      setActivityLogs(logs);
    } catch (err) {
      console.error('Failed to load activity logs:', err?.response?.data || err?.message);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-sm px-4 py-2 rounded-xl shadow-lg animate-fade-in">
            {toastMessage}
          </div>
        )}
        {/* Toolbar */}
        <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 lg:px-8 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <HiOutlineArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          {/* Status */}
          {saved && (
            <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
              <HiOutlineCheckCircle className="w-4 h-4" /> Saved
            </span>
          )}

          {!isNew && (
            <>
              <button
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                className={`p-2 rounded-xl transition-colors ${
                  note?.isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
                } ${favoriteLoading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                title={note?.isFavorite ? 'Unfavorite' : 'Favorite'}
              >
                {note?.isFavorite ? (
                  <HiStar className="w-5 h-5" />
                ) : (
                  <HiOutlineStar className="w-5 h-5" />
                )}
              </button>

              <button
                onClick={handleTogglePin}
                disabled={pinLoading}
                className={`p-2 rounded-xl transition-colors ${
                  note?.isPinned ? 'text-brand-600' : 'text-slate-400 hover:text-brand-600'
                } ${pinLoading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                title={note?.isPinned ? 'Unpin' : 'Pin'}
              >
                <HiOutlineMapPin className="w-5 h-5" />
              </button>

              <button
                onClick={handleToggleArchive}
                disabled={archiveLoading}
                className={`p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors ${
                  archiveLoading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
                }`}
                title={note?.isArchived ? 'Unarchive' : 'Archive'}
              >
                <HiOutlineArchiveBox className="w-5 h-5" />
              </button>

              <button
                onClick={() => setShowCollabModal(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-brand-600 transition-colors"
                title="Collaborators"
              >
                <HiOutlineUserPlus className="w-5 h-5" />
              </button>

              <button
                onClick={handleShowActivity}
                className="p-2 rounded-xl text-slate-400 hover:text-brand-600 transition-colors"
                title="Activity Log"
              >
                <HiOutlineClock className="w-5 h-5" />
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-red-500 transition-colors"
                title="Delete"
              >
                <HiOutlineTrash className="w-5 h-5" />
              </button>
            </>
          )}

          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="px-4 py-2 bg-gradient-to-r from-brand-600 to-purple-600 text-white rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-all shadow"
          >
            {saving ? 'Saving...' : isNew ? 'Create Note' : 'Save'}
          </button>
        </div>

        {/* Editor area */}
        <div className="max-w-4xl mx-auto px-4 lg:px-8 py-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full text-3xl font-bold bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-600 mb-4"
          />

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 mb-5 pb-5 border-b border-slate-200 dark:border-slate-700">
            {/* Folder */}
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="text-sm px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">No folder</option>
              {folders.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>

            {/* Color picker */}
            <div className="flex items-center gap-1.5">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${
                    color === c ? 'border-brand-500 scale-110' : 'border-transparent'
                  }`}
                />
              ))}
            </div>

            {/* Tags */}
            <form onSubmit={addTag} className="flex items-center gap-1">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add tag..."
                className="text-sm px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 w-28"
              />
              <button
                type="submit"
                className="text-xs px-2 py-1.5 rounded-lg bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 hover:bg-brand-200 dark:hover:bg-brand-900/60 transition-colors"
              >
                + Add
              </button>
            </form>

            {/* Tag chips */}
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300"
              >
                #{tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-500">
                  <HiOutlineXMark className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {/* Rich text editor */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <RichTextEditor value={content} onChange={setContent} placeholder="Start writing your note..." />
          </div>

          {/* Note metadata */}
          {!isNew && note && (
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400 dark:text-slate-500">
              <span>Created: {new Date(note.createdAt).toLocaleString()}</span>
              <span>Updated: {new Date(note.updatedAt).toLocaleString()}</span>
              <span>Owner: {note.owner?.name}</span>
              {note.collaborators?.length > 0 && (
                <span>
                  {note.collaborators.length} collaborator{note.collaborators.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Collaborators Modal */}
      {showCollabModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Collaborators</h3>
              <button
                onClick={() => {
                  setShowCollabModal(false);
                  setCollabError('');
                }}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            {/* Add collaborator form */}
            <form onSubmit={handleAddCollaborator} className="mb-5">
              {collabError && <p className="text-sm text-red-600 dark:text-red-400 mb-2">{collabError}</p>}
              <div className="flex gap-2 mb-2">
                <input
                  type="email"
                  required
                  value={collabEmail}
                  onChange={(e) => setCollabEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <select
                  value={collabRole}
                  onChange={(e) => setCollabRole(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                Add Collaborator
              </button>
            </form>

            {/* Existing collaborators */}
            {removeCollabError && <p className="text-sm text-red-600 dark:text-red-400 mb-2">{removeCollabError}</p>}

            {note?.collaborators?.length > 0 ? (
              <ul className="space-y-2">
                {note.collaborators.map((c) => (
                  <li key={c.user?._id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                      {c.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        {c.user?.name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{c.user?.email}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300">
                      {c.role}
                    </span>
                    <button
                      onClick={() => handleRemoveCollaborator(c.user?._id)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <HiOutlineXMark className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400 text-center">No collaborators yet</p>
            )}
          </div>
        </div>
      )}

      {/* Activity Log Modal */}
      {showActivity && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 border border-slate-200 dark:border-slate-700 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Activity Log</h3>
              <button onClick={() => setShowActivity(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <p className="text-sm text-slate-400 text-center">No activity yet</p>
            ) : (
              <ul className="space-y-3">
                {activityLogs.map((log) => (
                  <li key={log._id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                      {log.actor?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-medium">{log.actor?.name}</span>{' '}
                        <span className="text-brand-600 dark:text-brand-400">{log.action}</span> this note
                      </p>
                      <p className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !deleteLoading && setShowDeleteModal(false)}
          />
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/30">
                <HiOutlineTrash className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Delete note
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-6">
                  Are you sure you want to delete this note permanently? This action cannot be undone.
                </p>
              </div>

              <button
                onClick={() => !deleteLoading && setShowDeleteModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-md disabled:opacity-60"
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}