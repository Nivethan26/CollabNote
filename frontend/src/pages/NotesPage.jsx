import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { HiOutlinePlus, HiOutlineDocumentText } from 'react-icons/hi2';
import Sidebar from '../components/Sidebar';
import NoteCard from '../components/NoteCard';
import SearchBar from '../components/SearchBar';
import TagFilter from '../components/TagFilter';
import { noteService } from '../services/noteService';

export default function NotesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState(null);
  const [allTags, setAllTags] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const folder = searchParams.get('folder');
  const archived = searchParams.get('archived');
  const favorite = searchParams.get('favorite');
  const pinned = searchParams.get('pinned');

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (activeTag) params.tag = activeTag;
      if (folder) params.folder = folder;
      if (archived) params.archived = archived;
      if (favorite) params.favorite = favorite;
      if (pinned) params.pinned = pinned;

      const data = await noteService.getNotes(params);
      setNotes(data.notes);
      setTotalPages(data.pages);

      const tags = [...new Set(data.notes.flatMap((n) => n.tags || []))];
      setAllTags(tags);
      setError('');
    } catch (err) {
      setError('Failed to fetch notes. Please try again.');
    }
    setLoading(false);
  }, [search, activeTag, folder, archived, favorite, pinned, page]);

  useEffect(() => {
    setPage(1);
  }, [search, activeTag, folder, archived, favorite, pinned]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleUpdate = (updated) => {
    setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
  };

  const handleDelete = (note) => {
    setSelectedNote(note);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedNote?._id || deleteLoading) return;

    setDeleteLoading(true);
    setError('');

    try {
      await noteService.deleteNote(selectedNote._id);

      setNotes((prev) => prev.filter((n) => n._id !== selectedNote._id));
      setShowDeleteModal(false);
      setSelectedNote(null);
      setToastMessage('Note deleted successfully');

      setTimeout(() => {
        setToastMessage('');
      }, 2000);
    } catch (err) {
      console.error('Delete failed:', err?.response?.data || err?.message);
      setError('Failed to delete note. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const pageTitle = () => {
    if (archived === 'true') return 'Archived Notes';
    if (favorite === 'true') return 'Favorite Notes';
    if (pinned === 'true') return 'Pinned Notes';
    return 'All Notes';
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-slate-900 dark:bg-slate-800 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg border border-slate-700">
            {toastMessage}
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between mb-6 mt-10 lg:mt-0">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{pageTitle()}</h1>
          <button
            onClick={() => navigate('/notes/new')}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-600 to-purple-600 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-md"
          >
            <HiOutlinePlus className="w-4 h-4" /> New Note
          </button>
        </div>

        {/* Search */}
        <div className="mb-4">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <div className="mb-5">
            <TagFilter tags={allTags} activeTag={activeTag} onSelect={setActiveTag} />
          </div>
        )}

        {/* Notes grid */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <HiOutlineDocumentText className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-2">No notes found</h3>
            <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">
              {search ? 'Try a different search term' : 'Create your first note to get started'}
            </p>
            {!search && (
              <button
                onClick={() => navigate('/notes/new')}
                className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                <HiOutlinePlus className="w-4 h-4" /> Create Note
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {notes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onUpdate={handleUpdate}
                  onDelete={() => handleDelete(note)}
                  onRefresh={fetchNotes}
                  onToast={(message) => {
                    setToastMessage(message);
                    setTimeout(() => setToastMessage(''), 2000);
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-500 dark:text-slate-400 px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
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
                    <HiOutlineDocumentText className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Delete note
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-6">
                      Are you sure you want to delete{' '}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {selectedNote?.title || 'this note'}
                      </span>
                      ? This action cannot be undone.
                    </p>
                  </div>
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
                    onClick={confirmDelete}
                    disabled={deleteLoading}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-md disabled:opacity-60"
                  >
                    {deleteLoading ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                </div>
              </div>
            </div>
          )}
      </main>
    </div>
  );
}
