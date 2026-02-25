import { TYPE_META } from '../App';

const TYPE_ORDER = ['cookbook', 'tweet', 'linkedin', 'blog_technical', 'blog_coding', 'snippet', 'guide'];

export default function ContentTable({ rows, week, onSnippetClick, onFileOpen }) {
    const groups = TYPE_ORDER
        .map(type => ({ type, items: rows.filter(r => r.type === type) }))
        .filter(g => g.items.length > 0);

    return (
        <div className="content-section">
            {groups.map(({ type, items }) => {
                const meta = TYPE_META[type] || { icon: '📄', label: type, color: '#888' };
                return (
                    <div key={type} className="type-group">
                        <div className="type-group-header">
                            <span
                                className="type-badge"
                                style={{
                                    background: `${meta.color}18`,
                                    color: meta.color,
                                    border: `1px solid ${meta.color}40`,
                                }}
                            >
                                {meta.icon} {meta.label}
                            </span>
                            <span className="type-count">{items.length} file{items.length > 1 ? 's' : ''}</span>
                        </div>

                        <table className="content-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Filename</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((row, i) => {
                                    const ext = row.filename.split('.').pop().toLowerCase();
                                    const canView = ['md', 'ipynb'].includes(ext);
                                    return (
                                        <tr key={i}>
                                            <td className="title-cell">{row.title}</td>
                                            <td className="file-cell">{row.filename}</td>
                                            <td className="date-cell">{row.date}</td>
                                            <td>
                                                <div className="action-cell">
                                                    {canView ? (
                                                        <button
                                                            className="btn-view"
                                                            onClick={() => onFileOpen(row)}
                                                        >
                                                            {ext === 'ipynb' ? '📓 Open Notebook' : '📄 View'}
                                                        </button>
                                                    ) : (
                                                        <a
                                                            className="btn-view"
                                                            href={`/output/${week}/${getRelPath(row)}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            📂 Open
                                                        </a>
                                                    )}

                                                    {row.image_html_path && (
                                                        <button
                                                            className="btn-image"
                                                            onClick={() => onSnippetClick(row)}
                                                        >
                                                            🖼 Preview & Download
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                );
            })}
        </div>
    );
}

function getRelPath(row) {
    const parts = row.filepath.split('/');
    return parts.slice(2).join('/');
}
