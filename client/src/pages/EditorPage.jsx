import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContentItem, updateContentItem, getTags, getCategories } from '../services/api.js';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { TinyMCEEditor } from '../components/TinyMCEEditor.jsx';
import MetadataEditor from '../components/MetadataEditor.jsx';

const EditorPage = () => {
  const { contentId } = useParams();
  const navigate = useNavigate();

  const [contentItem, setContentItem] = useState(null);
  const [allTags, setAllTags] = useState([]);
  const [allCategories, setAllCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [contentRes, tagsRes, categoriesRes] = await Promise.all([
          getContentItem(contentId),
          getTags(),
          getCategories()
        ]);
        setContentItem(contentRes.data);
        setAllTags(tagsRes.data);
        setAllCategories(categoriesRes.data);
      } catch (err) {
        console.error("Failed to load page data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [contentId]);

  const handleSave = () => {
    setIsSaving(true);
    updateContentItem(contentId, contentItem)
      .then(res => {
        setContentItem(res.data);
        alert('Content saved successfully!');
      })
      .catch(() => alert('Failed to save content.'))
      .finally(() => setIsSaving(false));
  };

  const onMarkdownChange = useCallback((markdown) => {
    setContentItem(prev => ({ ...prev, markdown_content: markdown }));
  }, []);

  const handleMetadataChange = useCallback((newMetadata) => {
    setContentItem(prev => ({ ...prev, ...newMetadata }));
  }, []);

  if (loading) return <div className="max-w-7xl mx-auto"><Spinner /></div>;
  if (!contentItem) return <div className="max-w-7xl mx-auto"><ErrorMessage message="Content not found or failed to load." /></div>;

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Main Content Area */}
      <div className="lg:col-span-3">
           <button onClick={() => navigate('/')} className="mb-4 text-blue-600 hover:underline font-semibold">
              &larr; Back to Dashboard
          </button>
          <div className="bg-white p-8 rounded-lg shadow-md">
              <input
                  type="text"
                  value={contentItem.title}
                  onChange={(e) => setContentItem({...contentItem, title: e.target.value})}
                  className="text-4xl font-bold mb-6 w-full p-2 border-none focus:outline-none"
                  placeholder="Your Title Here..."
              />
              <div className="border-t pt-4">
                <TinyMCEEditor
                    key={contentId}
                    content={contentItem.markdown_content || ''}
                    onChange={onMarkdownChange}
                />
              </div>
          </div>
      </div>

      {/* Metadata Sidebar */}
      <div className="lg:col-span-1">
          <MetadataEditor
              content={contentItem}
              onSave={handleSave}
              isSaving={isSaving}
              onChange={handleMetadataChange}
              allTags={allTags}
              allCategories={allCategories}
          />
      </div>
    </div>
  );
};

export default EditorPage;