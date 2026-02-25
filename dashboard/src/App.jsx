import { useState, useEffect } from 'react';
import WeekSelector from './components/WeekSelector';
import ContentTable from './components/ContentTable';
import SnippetCard from './components/SnippetCard';
import FileViewer from './components/FileViewer';

export default function App() {
    const [weeks, setWeeks] = useState([]);
    const [selectedWeek, setSelectedWeek] = useState(null);
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeSnippet, setActiveSnippet] = useState(null);
    const [activeFile, setActiveFile] = useState(null); // {filepath, filename, fileType}

    useEffect(() => {
        fetch('/api/weeks')
            .then(r => r.json())
            .then(data => {
                setWeeks(data);
                if (data.length > 0) setSelectedWeek(data[0]);
            })
            .catch(() => setError('Could not connect to server. Run: npm run dev'));
    }, []);

    useEffect(() => {
        if (!selectedWeek) return;
        setLoading(true);
        setRows([]);
        setActiveSnippet(null);
        setActiveFile(null);
        fetch(`/api/weeks/${selectedWeek}`)
            .then(r => r.json())
            .then(data => { setRows(data); setLoading(false); })
            .catch(() => { setError('Failed to load week data'); setLoading(false); });
    }, [selectedWeek]);

    const handleSnippetClick = async (row) => {
        const htmlPath = row.image_html_path;
        if (!htmlPath) return;
        const file = htmlPath.split('/').pop();
        const res = await fetch(`/api/snippet-code/${selectedWeek}/${file}`);
        const data = await res.json();
        setActiveSnippet({ ...data, week: selectedWeek, file });
    };

    const handleFileOpen = (row) => {
        const ext = row.filename.split('.').pop().toLowerCase();
        const fileType = ext === 'ipynb' ? 'notebook' : 'markdown';
        setActiveFile({ filepath: row.filepath, filename: row.filename, fileType });
    };

    const counts = rows.reduce((acc, r) => {
        acc[r.type] = (acc[r.type] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="app">
            <header className="header">
                <div className="header-inner">
                    <div className="logo">
                        <div className="logo-icon">P</div>
                        <div>
                            <div className="logo-title">Portkey Content Dashboard</div>
                            <div className="logo-sub">AI DevRel Engine — Output Viewer</div>
                        </div>
                    </div>
                    {selectedWeek && rows.length > 0 && (
                        <div className="stats-row">
                            {Object.entries(counts).map(([type, count]) => (
                                <div key={type} className={`stat-pill type-${type.replace('_', '-')}`}>
                                    <span className="stat-icon">{TYPE_META[type]?.icon || '📄'}</span>
                                    <span>{count} {TYPE_META[type]?.label || type}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            <main className="main">
                {error && <div className="error-banner">⚠️ {error}</div>}

                <WeekSelector weeks={weeks} selected={selectedWeek} onSelect={w => setSelectedWeek(w)} />

                {loading && (
                    <div className="loading">
                        <div className="spinner" />
                        <span>Loading {selectedWeek} content…</span>
                    </div>
                )}

                {!loading && selectedWeek && rows.length > 0 && (
                    <ContentTable
                        rows={rows}
                        week={selectedWeek}
                        onSnippetClick={handleSnippetClick}
                        onFileOpen={handleFileOpen}
                    />
                )}

                {!loading && selectedWeek && rows.length === 0 && !error && (
                    <div className="empty">No content found for {selectedWeek}.</div>
                )}
            </main>

            {activeSnippet && (
                <SnippetCard
                    code={activeSnippet.code}
                    filename={activeSnippet.filename}
                    onClose={() => setActiveSnippet(null)}
                />
            )}

            {activeFile && (
                <FileViewer
                    filepath={activeFile.filepath}
                    filename={activeFile.filename}
                    fileType={activeFile.fileType}
                    onClose={() => setActiveFile(null)}
                />
            )}
        </div>
    );
}

export const TYPE_META = {
    cookbook: { icon: '📓', label: 'Cookbooks', color: '#7c5cbf' },
    tweet: { icon: '🐦', label: 'Tweets', color: '#1d9bf0' },
    linkedin: { icon: '💼', label: 'LinkedIn', color: '#0a66c2' },
    blog_technical: { icon: '📝', label: 'Tech Blog', color: '#9333ea' },
    blog_coding: { icon: '💻', label: 'Dev Blog', color: '#059669' },
    snippet: { icon: '🔧', label: 'Snippets', color: '#d97706' },
    guide: { icon: '📚', label: 'Guides', color: '#2563eb' },
};
