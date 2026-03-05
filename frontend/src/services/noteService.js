import api from './api';

export const noteService = {
  getNotes: async (params = {}) => {
    const { data } = await api.get('/notes', { params });
    return data;
  },
  getNoteById: async (id) => {
    const { data } = await api.get(`/notes/${id}`);
    return data;
  },
  createNote: async (noteData) => {
    const { data } = await api.post('/notes', noteData);
    return data;
  },
  updateNote: async (id, noteData) => {
    const { data } = await api.put(`/notes/${id}`, noteData);
    return data;
  },
  deleteNote: async (id) => {
    const { data } = await api.delete(`/notes/${id}`);
    return data;
  },
  togglePin: async (id) => {
    const { data } = await api.patch(`/notes/${id}/pin`);
    return data;
  },
  toggleArchive: async (id) => {
    const { data } = await api.patch(`/notes/${id}/archive`);
    return data;
  },
  toggleFavorite: async (id) => {
    const { data } = await api.patch(`/notes/${id}/favorite`);
    return data;
  },
  addCollaborator: async (id, email, role) => {
    const { data } = await api.post(`/notes/${id}/collaborators`, { email, role });
    return data;
  },
  removeCollaborator: async (id, userId) => {
    const { data } = await api.delete(`/notes/${id}/collaborators/${userId}`);
    return data;
  },
  getStats: async () => {
    const { data } = await api.get('/notes/stats');
    return data;
  },
  getActivityLogs: async (noteId) => {
    const { data } = await api.get(`/activity-logs/${noteId}`);
    return data;
  },
};
