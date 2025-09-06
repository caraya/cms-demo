import { Routes, Route, Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage.jsx'; // Corrected extension
import EditorPage from './pages/EditorPage.jsx';     // Corrected extension

function App() {
    return (
        <div className="bg-gray-50 min-h-screen font-sans">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
                    <Link to="/">
                        <h1 className="text-3xl font-bold leading-tight text-gray-900 hover:text-blue-600 transition-colors">
                            Content Management System
                        </h1>
                    </Link>
                </div>
            </header>
            <main className="py-8">
                <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/content/:contentId" element={<EditorPage />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
