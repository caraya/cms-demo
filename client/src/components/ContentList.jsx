import PropTypes from 'prop-types'; // Import PropTypes
import { Link } from 'react-router-dom';
import { useContent } from '../hooks/UseContent.jsx';
import Spinner from './Spinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';

const ContentList = ({ project }) => {
    const { content, loading, error } = useContent(project);

    if (!project) {
        return (
            <div className="flex items-center justify-center h-full bg-white rounded-lg shadow-md p-6">
                <p className="text-gray-500 text-xl">Select a project to view its content.</p>
            </div>
        );
    }

    if (loading) return <Spinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Content for: <span className="text-blue-600">{project.name}</span></h2>
            {content.length === 0 ? (
                <p className="text-gray-500">No content found for this project.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Title</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Status</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Visibility</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-700">
                            {content.map(item => (
                                <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                                    <td className="py-3 px-4 font-medium">{item.title}</td>
                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            item.status === 'published' ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'
                                        }`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4">
                                       <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            item.visibility === 'public' ? 'bg-blue-200 text-blue-800' : 'bg-purple-200 text-purple-800'
                                        }`}>
                                            {item.visibility}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4">
                                        <Link to={`/content/${item.id}`} className="text-blue-500 hover:underline font-semibold">
                                            Edit
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// Add prop-types validation
ContentList.propTypes = {
    project: PropTypes.shape({
        id: PropTypes.number.isRequired,
        name: PropTypes.string.isRequired,
    })
};

export default ContentList;