import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Project and Content List APIs
export const getProjects = () => apiClient.get('/projects');
export const getContentForProject = (projectId) => apiClient.get(`/content?project_id=${projectId}`);

// Single Content Item APIs
export const getContentItem = (id) => apiClient.get(`/content/${id}`);
export const updateContentItem = (id, data) => apiClient.put(`/content/${id}`, data);
export const createContentItem = (data) => apiClient.post('/content', data);

// New APIs for Phase 3
export const uploadFile = (formData) => {
    return apiClient.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};
export const getContentHistory = (id) => apiClient.get(`/content/${id}/history`);
export const exportContent = (id, format) => {
    return apiClient.get(`/content/${id}/export?format=${format}`, { responseType: 'blob' });
};
