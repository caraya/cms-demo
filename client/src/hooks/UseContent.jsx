import { useState, useEffect, useCallback } from 'react';
import { getContentForProject } from '../services/api.js';

export const useContent = (project) => {
    const [content, setContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchContent = useCallback(() => {
        if (!project) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        getContentForProject(project.id)
            .then(response => {
                setContent(response.data);
            })
            .catch(err => {
                console.error("Failed to fetch content:", err);
                setError(`Could not load content for "${project.name}".`);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [project]);

    useEffect(() => {
        fetchContent();
    }, [fetchContent]);

    return { content, loading, error };
};