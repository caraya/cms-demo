import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const api = axios.create({
    baseURL: API_URL,
});

// Project Endpoints
export const getProjects = () => api.get('/projects');

// Content Endpoints
export const getContentForProject = (projectId) => api.get(`/content/project/${projectId}`);
export const getContentItem = (id) => api.get(`/content/${id}`);
export const updateContentItem = (id, content) => api.put(`/content/${id}`, content);
export const uploadFile = (formData) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
});

// Metadata Endpoints
export const getTags = () => api.get('/tags');
export const getCategories = () => api.get('/categories');

export default api;
