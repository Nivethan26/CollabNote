const Note = require('../models/Note');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

const logActivity = async (noteId, actorId, action, meta = {}) => {
  try {
    await ActivityLog.create({ note: noteId, actor: actorId, action, meta });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

const canAccess = (note, userId, requireEditor = false) => {
  const uid = userId?.toString();

  // owner can be ObjectId OR populated object
  const ownerId = (note.owner?._id || note.owner)?.toString();
  if (ownerId === uid) return true;

  const collab = (note.collaborators || []).find((c) => {
    const collabUserId = (c.user?._id || c.user)?.toString();
    return collabUserId === uid;
  });

  if (!collab) return false;
  if (requireEditor) return collab.role === 'editor';
  return true;
};

// GET /api/notes
const getNotes = async (req, res) => {
  try {
    const { search, tag, folder, archived, favorite, pinned, page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const query = {
      $or: [{ owner: userId }, { 'collaborators.user': userId }],
      isArchived: archived === 'true',
    };

    if (favorite === 'true') query.isFavorite = true;
    if (pinned === 'true') query.isPinned = true;
    if (folder) query.folder = folder;
    if (tag) query.tags = tag;

    if (search) {
      query.$and = [
        { $or: [{ owner: userId }, { 'collaborators.user': userId }] },
        {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { content: { $regex: search, $options: 'i' } },
            { tags: { $regex: search, $options: 'i' } },
          ],
        },
      ];
      delete query.$or;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [notes, total] = await Promise.all([
      Note.find(query)
        .populate('owner', 'name email avatar')
        .populate('collaborators.user', 'name email avatar')
        .populate('folder', 'name')
        .sort({ isPinned: -1, updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Note.countDocuments(query),
    ]);

    res.json({ notes, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/notes/:id
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('collaborators.user', 'name email avatar')
      .populate('folder', 'name');

    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!canAccess(note, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/notes
const createNote = async (req, res) => {
  try {
    const { title, content, tags, color, folder } = req.body;
    const note = await Note.create({
      title: title || 'Untitled Note',
      content: content || '',
      tags: tags || [],
      color: color || '#ffffff',
      folder: folder || null,
      owner: req.user._id,
    });

    await logActivity(note._id, req.user._id, 'created');

    const populated = await note.populate('owner', 'name email avatar');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/notes/:id
const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!canAccess(note, req.user._id, true)) return res.status(403).json({ message: 'Access denied' });

    const { title, content, tags, color, folder } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    if (color !== undefined) note.color = color;
    if (folder !== undefined) note.folder = folder;

    await note.save();
    await logActivity(note._id, req.user._id, 'updated');

    const populated = await note.populate([
      { path: 'owner', select: 'name email avatar' },
      { path: 'collaborators.user', select: 'name email avatar' },
      { path: 'folder', select: 'name' },
    ]);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/notes/:id
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the owner can delete this note' });

    await logActivity(note._id, req.user._id, 'deleted', { title: note.title });
    await note.deleteOne();
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/notes/:id/pin
const togglePin = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!canAccess(note, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    note.isPinned = !note.isPinned;
    await note.save();
    await logActivity(note._id, req.user._id, note.isPinned ? 'pinned' : 'unpinned');
    res.json({ isPinned: note.isPinned });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/notes/:id/archive
const toggleArchive = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!canAccess(note, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    note.isArchived = !note.isArchived;
    await note.save();
    await logActivity(note._id, req.user._id, note.isArchived ? 'archived' : 'unarchived');
    res.json({ isArchived: note.isArchived });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PATCH /api/notes/:id/favorite
const toggleFavorite = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (!canAccess(note, req.user._id)) return res.status(403).json({ message: 'Access denied' });

    note.isFavorite = !note.isFavorite;
    await note.save();
    await logActivity(note._id, req.user._id, note.isFavorite ? 'favorited' : 'unfavorited');
    res.json({ isFavorite: note.isFavorite });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/notes/:id/collaborators
const addCollaborator = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the owner can manage collaborators' });

    const { email, role } = req.body;
    const targetUser = await User.findOne({ email: email.toLowerCase() });
    if (!targetUser) return res.status(404).json({ message: 'User with that email not found' });
    if (targetUser._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot add yourself as a collaborator' });

    const alreadyCollab = note.collaborators.find(
      (c) => c.user.toString() === targetUser._id.toString()
    );
    if (alreadyCollab) return res.status(400).json({ message: 'User is already a collaborator' });

    note.collaborators.push({ user: targetUser._id, role: role || 'viewer' });
    await note.save();
    await logActivity(note._id, req.user._id, 'collaborator_added', { email, role });

    const populated = await note.populate('collaborators.user', 'name email avatar');
    res.json(populated.collaborators);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/notes/:id/collaborators/:userId
const removeCollaborator = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the owner can manage collaborators' });

    note.collaborators = note.collaborators.filter(
      (c) => c.user.toString() !== req.params.userId
    );
    await note.save();
    await logActivity(note._id, req.user._id, 'collaborator_removed', { userId: req.params.userId });

    res.json({ message: 'Collaborator removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/notes/stats
const getStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const [total, pinned, archived, favorites] = await Promise.all([
      Note.countDocuments({ $or: [{ owner: userId }, { 'collaborators.user': userId }], isArchived: false }),
      Note.countDocuments({ $or: [{ owner: userId }, { 'collaborators.user': userId }], isPinned: true, isArchived: false }),
      Note.countDocuments({ $or: [{ owner: userId }, { 'collaborators.user': userId }], isArchived: true }),
      Note.countDocuments({ $or: [{ owner: userId }, { 'collaborators.user': userId }], isFavorite: true, isArchived: false }),
    ]);
    res.json({ total, pinned, archived, favorites });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
  toggleArchive,
  toggleFavorite,
  addCollaborator,
  removeCollaborator,
  getStats,
};
