// ========== File: src/components/CrepeEditor.jsx (Definitive Fix) ==========
import { useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Crepe } from '@milkdown/crepe';
import { replaceAll } from '@milkdown/utils';
import { uploadFile } from '../services/api';

import "@milkdown/crepe/theme/common/style.css";
import "@milkdown/crepe/theme/frame.css";

export const CrepeEditor = ({ content, onChange }) => {
    const editorRootRef = useRef(null);
    const editorInstance = useRef(null);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        if (editorRootRef.current && !editorInstance.current) {
            const crepe = new Crepe({
                root: editorRootRef.current,
                // Start with an empty string and set content imperatively.
                defaultValue: '',
                listener: {
                    markdown: [
                        (getMarkdown) => {
                            const markdown = getMarkdown();
                            onChangeRef.current(markdown);
                        },
                    ],
                },
                uploader: async (files) => {
                    const formData = new FormData();
                    const file = files[0];
                    if (!file) return [];

                    formData.append('file', file);
                    const res = await uploadFile(formData);
                    const serverUrl = 'http://localhost:3001';

                    return [{
                        name: file.name,
                        url: serverUrl + res.data.filePath,
                    }];
                },
            });

            // Manually create the editor and set the content once it's ready
            crepe.create().then((editor) => {
                editorInstance.current = editor;
                // Sanitize the content and use the replaceAll action to set it.
                // This avoids the race condition causing duplication.
                const sanitizedContent = content.replace(/\\n/g, '\n');
                editor.action(replaceAll(sanitizedContent));
            });
        }

        return () => {
            if (editorInstance.current) {
                editorInstance.current.destroy();
                editorInstance.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div ref={editorRootRef} />;
};

CrepeEditor.propTypes = {
    content: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
};