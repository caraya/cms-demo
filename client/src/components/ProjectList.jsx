import PropTypes from 'prop-types';
import { useProjects } from '../hooks/UseProjects.jsx';
import Spinner from './Spinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';

const ProjectList = ({ onProjectSelect, activeProjectId }) => {
    const { projects, loading, error } = useProjects();

    if (loading) return <Spinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="bg-white shadow-md rounded-lg p-4">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Projects</h2>
            <ul className="space-y-2">
                {projects.map(project => (
                    <li key={project.id}>
                        <button
                            onClick={() => onProjectSelect(project)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                activeProjectId === project.id
                                    ? 'bg-blue-500 text-white shadow-lg'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                        >
                            <h3 className="font-semibold text-lg">{project.name}</h3>
                            <p className={`text-sm ${activeProjectId === project.id ? 'text-blue-100' : 'text-gray-500'}`}>{project.description}</p>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

ProjectList.propTypes = {
    onProjectSelect: PropTypes.func.isRequired,
    activeProjectId: PropTypes.number
};

export default ProjectList;
