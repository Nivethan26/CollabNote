import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { folderService } from '../services/folderService';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [folders, setFolders] = useState([]);
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    folderService.getFolders().then(setFolders).catch((err) => console.error('Failed to load folders:', err));
  }, []);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      const folder = await folderService.createFolder(newFolderName.trim());
      setFolders((prev) => [folder, ...prev]);
      setNewFolderName('');
      setShowFolderInput(false);
    } catch (err) {
      console.error('Failed to create folder:', err);
    }
  };

  const handleDeleteFolder = async (id) => {
    try {
      await folderService.deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      console.error('Failed to delete folder:', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-brand-600 text-white shadow-md'
        : 'text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-300'
    }`;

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
          onClick={() => { navigate('/notes/new'); setMobileOpen(false); }}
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
        <NavLink to="/notes" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <HiOutlineDocumentText className="w-5 h-5" /> All Notes
        </NavLink>
        <NavLink to="/notes?favorite=true" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <HiOutlineStar className="w-5 h-5" /> Favorites
        </NavLink>
        <NavLink to="/notes?archived=true" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <HiOutlineArchiveBox className="w-5 h-5" /> Archived
        </NavLink>

        {/* Folders */}
        <div className="pt-4">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Folders
            </span>
            <button
              onClick={() => setShowFolderInput((v) => !v)}
              className="text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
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

          {folders.map((folder) => (
            <div key={folder._id} className="flex items-center group">
              <NavLink
                to={`/notes?folder=${folder._id}`}
                className={({ isActive }) =>
                  `flex-1 flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-300'
                  }`
                }
                onClick={() => setMobileOpen(false)}
              >
                <HiOutlineFolderOpen className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">{folder.name}</span>
              </NavLink>
              <button
                onClick={() => handleDeleteFolder(folder._id)}
                className="opacity-0 group-hover:opacity-100 ml-1 p-1 text-slate-400 hover:text-red-500 transition-all"
              >
                <HiOutlineTrash className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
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
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors">
            <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-slate-800 rounded-xl shadow-md text-slate-700 dark:text-slate-300"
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
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 shadow-2xl transform transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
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
