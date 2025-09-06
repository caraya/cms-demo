import { useState, useEffect } from 'react';
import { getProjects } from '../services/api.js';

export const useProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getProjects()
            .then(response => {
                setProjects(response.data);
            })
            .catch(err => {
                console.error("Failed to fetch projects:", err);
                setError("Could not load projects. Is the backend server running?");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return { projects, loading, error };
};