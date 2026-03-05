const Folder = require('../models/Folder');
const Note = require('../models/Note');

// GET /api/folders
const getFolders = async (req, res) => {
  try {
    const folders = await Folder.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(folders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/folders
const createFolder = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Folder name is required' });

    const existing = await Folder.findOne({ name: name.trim(), owner: req.user._id });
    if (existing) return res.status(400).json({ message: 'Folder with this name already exists' });

    const folder = await Folder.create({ name: name.trim(), owner: req.user._id });
    res.status(201).json(folder);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/folders/:id
const updateFolder = async (req, res) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
    if (!folder) return res.status(404).json({ message: 'Folder not found' });

    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Folder name is required' });

    folder.name = name.trim();
    await folder.save();
    res.json(folder);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/folders/:id
const deleteFolder = async (req, res) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
    if (!folder) return res.status(404).json({ message: 'Folder not found' });

    await Note.updateMany({ folder: folder._id }, { $set: { folder: null } });
    await folder.deleteOne();
    res.json({ message: 'Folder deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getFolders, createFolder, updateFolder, deleteFolder };
