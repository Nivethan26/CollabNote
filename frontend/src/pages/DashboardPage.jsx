import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineDocumentText,
  HiOutlineMapPin,
  HiOutlineArchiveBox,
  HiOutlineStar,
  HiOutlinePlus,
  HiOutlineClock,
} from 'react-icons/hi2';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { noteService } from '../services/noteService';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-sm">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, pinned: 0, archived: 0, favorites: 0 });
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, notesData] = await Promise.all([
          noteService.getStats(),
          noteService.getNotes({ limit: 5 }),
        ]);
        setStats(statsData);
        setRecentNotes(notesData.notes);
        setError('');
      } catch (err) {
        setError('Failed to load dashboard data. Please try again.');
      }
      setLoading(false);
    };
    load();
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const stripHtml = (html) => {
    if (!html) return '';
    try {
      return new DOMParser().parseFromString(html, 'text/html').body.textContent || '';
    } catch {
      return '';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {/* Header */}
        <div className="mb-8 mt-10 lg:mt-0">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Here&apos;s what&apos;s happening with your notes today.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <StatCard icon={HiOutlineDocumentText} label="Total Notes" value={loading ? '—' : stats.total} color="bg-brand-500" />
          <StatCard icon={HiOutlineMapPin} label="Pinned" value={loading ? '—' : stats.pinned} color="bg-purple-500" />
          <StatCard icon={HiOutlineStar} label="Favorites" value={loading ? '—' : stats.favorites} color="bg-amber-500" />
          <StatCard icon={HiOutlineArchiveBox} label="Archived" value={loading ? '—' : stats.archived} color="bg-slate-500" />
        </div>

        {/* Recent Notes */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
            {error}
          </div>
        )}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <HiOutlineClock className="w-5 h-5 text-brand-500" />
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">Recent Notes</h2>
            </div>
            <button
              onClick={() => navigate('/notes')}
              className="text-sm text-brand-600 dark:text-brand-400 hover:underline"
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : recentNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <HiOutlineDocumentText className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-slate-500 dark:text-slate-400 mb-4">No notes yet. Create your first one!</p>
              <button
                onClick={() => navigate('/notes/new')}
                className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                <HiOutlinePlus className="w-4 h-4" /> New Note
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {recentNotes.map((note) => (
                <li
                  key={note._id}
                  onClick={() => navigate(`/notes/${note._id}`)}
                  className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <HiOutlineDocumentText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {note.title || 'Untitled Note'}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                      {stripHtml(note.content) || 'No content'}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick action */}
        <div className="mt-6 p-6 bg-gradient-to-r from-brand-600 to-purple-600 rounded-2xl text-white shadow-lg">
          <h3 className="font-semibold text-lg mb-1">Ready to capture a new idea?</h3>
          <p className="text-brand-100 text-sm mb-4">Create a new note with rich text, tags, and collaborators.</p>
          <button
            onClick={() => navigate('/notes/new')}
            className="flex items-center gap-2 px-4 py-2 bg-white text-brand-700 rounded-xl text-sm font-semibold hover:bg-brand-50 transition-colors"
          >
            <HiOutlinePlus className="w-4 h-4" /> New Note
          </button>
        </div>
      </main>
    </div>
  );
}
