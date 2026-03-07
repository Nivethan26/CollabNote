import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineFolderOpen,
  HiOutlineStar,
  HiOutlineArchiveBox,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineArrowRightOnRectangle,
  HiOutlinePencilSquare,
  HiBars3,
  HiXMark,
  HiOutlineExclamationTriangle,
  HiCheckCircle,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { folderService } from '../services/folderService';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [folders, setFolders] = useState([]);
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [folderError, setFolderError] = useState('');

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showLogoutToast, setShowLogoutToast] = useState(false);

  useEffect(() => {
    folderService
      .getFolders()
      .then(setFolders)
      .catch(() => setFolderError('Failed to load folders. Please try again.'));
  }, []);

  useEffect(() => {
    let timer;
    if (showLogoutToast) {
      timer = setTimeout(() => {
        setShowLogoutToast(false);
        navigate('/login');
      }, 1400);
    }
    return () => clearTimeout(timer);
  }, [showLogoutToast, navigate]);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    setFolderError('');
    if (!newFolderName.trim()) return;
    try {
      const folder = await folderService.createFolder(newFolderName.trim());
      setFolders((prev) => [folder, ...prev]);
      setNewFolderName('');
      setShowFolderInput(false);
    } catch {
      setFolderError('Failed to create folder. Please try again.');
    }
  };

  const handleDeleteFolder = async (id) => {
    setFolderError('');
    try {
      await folderService.deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f._id !== id));
    } catch {
      setFolderError('Failed to delete folder. Please try again.');
    }
  };

  const openLogoutModal = () => {
    setShowLogoutModal(true);
  };

  const closeLogoutModal = () => {
    setShowLogoutModal(false);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    setMobileOpen(false);
    logout();
    setShowLogoutToast(true);
  };

  // ---------- Active state handling for /notes with query params ----------
  const isNotesPath = location.pathname === '/notes';
  const qs = new URLSearchParams(location.search);

  const activeView =
    qs.get('favorite') === 'true'
      ? 'favorite'
      : qs.get('archived') === 'true'
      ? 'archived'
      : qs.get('folder')
      ? `folder:${qs.get('folder')}`
      : 'all';

  const itemClass = (active) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
      active
        ? 'bg-brand-600 text-white shadow-md'
        : 'text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-300'
    }`;

  const navLinkClass = ({ isActive }) => itemClass(isActive);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-slate-200 dark:border-slate-700">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
          <HiOutlinePencilSquare className="text-white w-5 h-5" />
        </div>
        <span className="text-lg font-bold bg-gradient-to-r from-brand-600 to-purple-600 bg-clip-text text-transparent">
          CollabNote
        </span>
      </div>

      {/* New Note */}
      <div className="px-3 py-4">
        <button
          onClick={() => {
            navigate('/notes/new');
            setMobileOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-purple-600 text-white py-2.5 rounded-xl font-medium text-sm hover:opacity-90 transition-opacity shadow-md"
        >
          <HiOutlinePlus className="w-5 h-5" />
          New Note
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <HiOutlineHome className="w-5 h-5" /> Dashboard
        </NavLink>

        <NavLink
          to="/notes"
          end
          className={({ isActive }) => itemClass(isActive && activeView === 'all')}
          onClick={() => setMobileOpen(false)}
        >
          <HiOutlineDocumentText className="w-5 h-5" /> All Notes
        </NavLink>

        <Link
          to="/notes?favorite=true"
          className={itemClass(isNotesPath && activeView === 'favorite')}
          onClick={() => setMobileOpen(false)}
        >
          <HiOutlineStar className="w-5 h-5" /> Favorites
        </Link>

        <Link
          to="/notes?archived=true"
          className={itemClass(isNotesPath && activeView === 'archived')}
          onClick={() => setMobileOpen(false)}
        >
          <HiOutlineArchiveBox className="w-5 h-5" /> Archived
        </Link>

        {/* Folders */}
        <div className="pt-4">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Folders
            </span>
            <button
              onClick={() => setShowFolderInput((v) => !v)}
              className="text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              title="Add folder"
            >
              <HiOutlinePlus className="w-4 h-4" />
            </button>
          </div>

          {showFolderInput && (
            <form onSubmit={handleCreateFolder} className="mb-2">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name..."
                autoFocus
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-brand-300 dark:border-brand-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </form>
          )}

          {folderError && (
            <div className="mb-2 p-2 rounded bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
              {folderError}
            </div>
          )}

          {folders.map((folder) => {
            const isFolderActive = isNotesPath && activeView === `folder:${folder._id}`;

            return (
              <div key={folder._id} className="flex items-center group">
                <Link
                  to={`/notes?folder=${folder._id}`}
                  className={`${itemClass(isFolderActive)} flex-1`}
                  onClick={() => setMobileOpen(false)}
                >
                  <HiOutlineFolderOpen className="w-5 h-5 flex-shrink-0" />
                  <span className="truncate">{folder.name}</span>
                </Link>

                <button
                  onClick={() => handleDeleteFolder(folder._id)}
                  className="opacity-0 group-hover:opacity-100 ml-1 p-1 text-slate-400 hover:text-red-500 transition-all"
                  title="Delete folder"
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-slate-200 dark:border-slate-700 space-y-1">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
        >
          {isDark ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        <div className="flex items-center gap-3 px-4 py-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={openLogoutModal}
            className="text-slate-400 hover:text-red-500 transition-colors"
            title="Logout"
          >
            <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Success Toast */}
      {showLogoutToast && (
        <div className="fixed top-5 right-5 z-[100] animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 shadow-2xl px-4 py-3 min-w-[250px]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
              <HiCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Logged out
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                You have been signed out successfully.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeLogoutModal}
          />
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/30">
                <HiOutlineExclamationTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Confirm logout
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-6">
                  Are you sure you want to log out from your account?
                </p>
              </div>

              <button
                onClick={closeLogoutModal}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={closeLogoutModal}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-md"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-white dark:bg-slate-800 rounded-xl shadow-md text-slate-700 dark:text-slate-300"
      >
        <HiBars3 className="w-6 h-6" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed inset-y-0 right-0 z-50 w-64 bg-white dark:bg-slate-900 shadow-2xl transform transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <HiXMark className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
}