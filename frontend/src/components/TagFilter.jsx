import { HiXMark } from 'react-icons/hi2';

const COLORS = [
  'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
];

export default function TagFilter({ tags, activeTag, onSelect }) {
  if (!tags || tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag, i) => (
        <button
          key={tag}
          onClick={() => onSelect(activeTag === tag ? null : tag)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            activeTag === tag
              ? 'ring-2 ring-offset-1 ring-brand-500 ' + COLORS[i % COLORS.length]
              : COLORS[i % COLORS.length] + ' hover:opacity-80'
          }`}
        >
          #{tag}
          {activeTag === tag && <HiXMark className="w-3 h-3" />}
        </button>
      ))}
    </div>
  );
}
