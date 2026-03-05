import api from './api';

export const folderService = {
  getFolders: async () => {
    const { data } = await api.get('/folders');
    return data;
  },
  createFolder: async (name) => {
    const { data } = await api.post('/folders', { name });
    return data;
  },
  updateFolder: async (id, name) => {
    const { data } = await api.put(`/folders/${id}`, { name });
    return data;
  },
  deleteFolder: async (id) => {
    const { data } = await api.delete(`/folders/${id}`);
    return data;
  },
};
