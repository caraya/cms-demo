import { useState } from 'react';
import ProjectList from '../components/ProjectList.jsx';
import ContentList from '../components/ContentList.jsx';

const DashboardPage = () => {
    const [selectedProject, setSelectedProject] = useState(null);

    return (
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <ProjectList
                    onProjectSelect={setSelectedProject}
                    activeProjectId={selectedProject?.id}
                />
            </div>
            <div className="md:col-span-2">
                <ContentList project={selectedProject} />
            </div>
        </div>
    );
};

export default DashboardPage;