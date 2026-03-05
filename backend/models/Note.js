const mongoose = require('mongoose');

const collaboratorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['viewer', 'editor'], default: 'viewer' },
});

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, default: 'Untitled Note' },
    content: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collaborators: [collaboratorSchema],
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    isFavorite: { type: Boolean, default: false },
    color: { type: String, default: '#ffffff' },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
  },
  { timestamps: true }
);

noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Note', noteSchema);
