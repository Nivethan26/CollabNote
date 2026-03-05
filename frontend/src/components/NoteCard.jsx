import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineStar,
  HiStar,
  HiOutlineArchiveBox,
  HiOutlineTrash,
  HiOutlineEllipsisVertical,
  HiOutlinePencil,
  HiOutlineMapPin,
} from 'react-icons/hi2';
import { noteService } from '../services/noteService';

const TAG_COLORS = [
  'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
];

export default function NoteCard({ note, onUpdate, onDelete }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (fn) => async (e) => {
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    try { await fn(); } finally { setLoading(false); }
  };

  const handleToggleFavorite = handle(async () => {
    const res = await noteService.toggleFavorite(note._id);
    onUpdate({ ...note, isFavorite: res.isFavorite });
  });

  const handleTogglePin = handle(async () => {
    const res = await noteService.togglePin(note._id);
    onUpdate({ ...note, isPinned: res.isPinned });
  });

  const handleArchive = handle(async () => {
    const res = await noteService.toggleArchive(note._id);
    onUpdate({ ...note, isArchived: res.isArchived });
    setMenuOpen(false);
  });

  const handleDelete = handle(async () => {
    if (!window.confirm('Delete this note?')) return;
    await noteService.deleteNote(note._id);
    onDelete(note._id);
    setMenuOpen(false);
  });

  const stripHtml = (html) => {
    if (!html) return '';
    try {
      return new DOMParser().parseFromString(html, 'text/html').body.textContent || '';
    } catch {
      return html.replace(/<[^>]*>/g, '');
    }
  };
  const preview = stripHtml(note.content).slice(0, 120);

  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      onClick={() => navigate(`/notes/${note._id}`)}
      className="group relative bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 cursor-pointer hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-600 transition-all duration-200"
    >
      {/* Pinned badge */}
      {note.isPinned && (
        <div className="absolute -top-2 -right-2 bg-brand-600 text-white rounded-full p-1 shadow">
          <HiOutlineMapPin className="w-3 h-3" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 flex-1">
          {note.title || 'Untitled Note'}
        </h3>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={handleToggleFavorite}
            className={`p-1 rounded-lg transition-colors ${
              note.isFavorite
                ? 'text-amber-500'
                : 'text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 hover:text-amber-500'
            }`}
          >
            {note.isFavorite ? (
              <HiStar className="w-4 h-4" />
            ) : (
              <HiOutlineStar className="w-4 h-4" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
              className="p-1 rounded-lg text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 hover:text-slate-600 dark:hover:text-slate-300 transition-all"
            >
              <HiOutlineEllipsisVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-7 z-20 w-40 bg-white dark:bg-slate-700 rounded-xl shadow-xl border border-slate-200 dark:border-slate-600 py-1"
              >
                <button
                  onClick={() => { navigate(`/notes/${note._id}`); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600"
                >
                  <HiOutlinePencil className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={handleTogglePin}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600"
                >
                  <HiOutlineMapPin className="w-4 h-4" />
                  {note.isPinned ? 'Unpin' : 'Pin'}
                </button>
                <button
                  onClick={handleArchive}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600"
                >
                  <HiOutlineArchiveBox className="w-4 h-4" />
                  {note.isArchived ? 'Unarchive' : 'Archive'}
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <HiOutlineTrash className="w-4 h-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview */}
      {preview && (
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-3">{preview}</p>
      )}

      {/* Tags */}
      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.slice(0, 3).map((tag, i) => (
            <span
              key={tag}
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${TAG_COLORS[i % TAG_COLORS.length]}`}
            >
              #{tag}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
              +{note.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{formattedDate}</span>
        {note.collaborators?.length > 0 && (
          <div className="flex -space-x-1">
            {note.collaborators.slice(0, 3).map((c) => (
              <div
                key={c.user?._id || c._id}
                title={c.user?.name}
                className="w-5 h-5 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold border border-white dark:border-slate-800"
              >
                {c.user?.name?.[0]?.toUpperCase()}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
