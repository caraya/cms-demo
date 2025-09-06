import PropTypes from 'prop-types';
import Select from 'react-select';

const MetadataEditor = ({ content, onSave, isSaving, onChange, allTags, allCategories }) => {

    const handleSelectChange = (selectedOptions, action) => {
        onChange({ [action.name]: selectedOptions ? selectedOptions.map(opt => ({ id: opt.value, name: opt.label })) : [] });
    };

    const handleInputChange = (e) => {
        onChange({ [e.target.name]: e.target.value });
    };

    const tagOptions = allTags.map(tag => ({ value: tag.id, label: tag.name }));
    const categoryOptions = allCategories.map(cat => ({ value: cat.id, label: cat.name }));

    const selectedTags = content.tags ? content.tags.map(tag => ({ value: tag.id, label: tag.name })) : [];
    const selectedCategories = content.categories ? content.categories.map(cat => ({ value: cat.id, label: cat.name })) : [];

    return (
        <div className="bg-white p-6 rounded-lg shadow-md sticky top-8">
            <h3 className="text-xl font-bold mb-4 border-b pb-2">Details</h3>
            <div className="space-y-4">
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                        id="status"
                        name="status"
                        value={content.status}
                        onChange={handleInputChange}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                        <option>draft</option>
                        <option>published</option>
                        <option>archived</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="visibility" className="block text-sm font-medium text-gray-700">Visibility</label>
                    <select
                        id="visibility"
                        name="visibility"
                        value={content.visibility}
                        onChange={handleInputChange}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                        <option>private</option>
                        <option>public</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="author" className="block text-sm font-medium text-gray-700">Author</label>
                    <input
                        type="text"
                        id="author"
                        name="author"
                        value={content.author || ''}
                        onChange={handleInputChange}
                        className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    />
                </div>

                <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags</label>
                    <Select
                        id="tags"
                        name="tags"
                        isMulti
                        options={tagOptions}
                        value={selectedTags}
                        onChange={handleSelectChange}
                        className="mt-1"
                        classNamePrefix="select"
                    />
                </div>

                <div>
                    <label htmlFor="categories" className="block text-sm font-medium text-gray-700">Categories</label>
                     <Select
                        id="categories"
                        name="categories"
                        isMulti
                        options={categoryOptions}
                        value={selectedCategories}
                        onChange={handleSelectChange}
                        className="mt-1"
                        classNamePrefix="select"
                    />
                </div>
            </div>

            <button
                onClick={onSave}
                disabled={isSaving}
                className="mt-6 w-full px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 disabled:bg-gray-400"
            >
                {isSaving ? 'Saving...' : 'Save All Changes'}
            </button>
        </div>
    );
};

MetadataEditor.propTypes = {
    content: PropTypes.object.isRequired,
    onSave: PropTypes.func.isRequired,
    isSaving: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
    allTags: PropTypes.array.isRequired,
    allCategories: PropTypes.array.isRequired,
};

export default MetadataEditor;
