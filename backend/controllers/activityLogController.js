const ActivityLog = require('../models/ActivityLog');
const Note = require('../models/Note');

// GET /api/activity-logs/:noteId
const getActivityLogs = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    const userId = req.user._id;
    const isOwner = note.owner.toString() === userId.toString();
    const isCollab = note.collaborators.some((c) => c.user.toString() === userId.toString());
    if (!isOwner && !isCollab) return res.status(403).json({ message: 'Access denied' });

    const logs = await ActivityLog.find({ note: req.params.noteId })
      .populate('actor', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getActivityLogs };
