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
    } catch (err) {
      console.error('Failed to fetch notes:', err);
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

  const handleDelete = (id) => {
    setNotes((prev) => prev.filter((n) => n._id !== id));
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
                  onDelete={handleDelete}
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
      </main>
    </div>
  );
}
