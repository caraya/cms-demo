import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import EditorPage from './pages/EditorPage';

function App() {
    return (
        <div className="bg-gray-50 min-h-screen font-sans">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold leading-tight text-gray-900">
                        Content Management System
                    </h1>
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
