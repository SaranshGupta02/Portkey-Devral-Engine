import { useRef } from 'react';
import { toPng } from 'html-to-image';

// Dracula-palette Python highlighter (high contrast on dark bg)
const KW_RE = /\b(import|from|as|def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|try|except|with|raise|lambda|pass|break|continue|yield|async|await|global|nonlocal|del)\b/g;
const BI_RE = /\b(str|int|float|bool|list|dict|tuple|set|len|print|range|type|os|getenv|open|super|self|cls|any|all|min|max|sum|zip|map|filter|enumerate|input|format|vars|dir)\b/g;

function highlightLine(line) {
    if (!line.trim()) return <span>&nbsp;</span>;

    const commentIdx = line.indexOf('#');
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const commentRaw = commentIdx >= 0 ? line.slice(commentIdx) : '';

    let h = codePart
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Strings (yellow)
    h = h.replace(/(f?"[^"]*"|f?'[^']*')/g, '<span style="color:#f1fa8c">$1</span>');
    // Numbers (purple)
    h = h.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#bd93f9">$1</span>');
    // Keywords (pink)
    h = h.replace(KW_RE, '<span style="color:#ff79c6">$1</span>');
    // Built-ins (cyan)
    h = h.replace(BI_RE, '<span style="color:#8be9fd">$1</span>');
    // Method calls (green)
    h = h.replace(/(\.[a-z_][a-zA-Z0-9_]*)\s*\(/g, '<span style="color:#50fa7b">$1</span>(');

    const cmt = commentRaw
        ? `<span style="color:#6272a4;font-style:italic">${commentRaw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`
        : '';

    return <span dangerouslySetInnerHTML={{ __html: h + cmt }} />;
}

export default function SnippetCard({ code, filename, onClose }) {
    const cardRef = useRef(null);

    const handleDownload = async () => {
        if (!cardRef.current) return;
        try {
            const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, backgroundColor: null });
            const link = document.createElement('a');
            link.download = filename.replace(/\.[^.]+$/, '') + '.png';
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error('Screenshot failed:', err);
        }
    };

    const lines = code.split('\n');

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal-inner">

                <div className="modal-actions">
                    <button className="btn-close" onClick={onClose}>✕ Close</button>
                    <button className="btn-download" onClick={handleDownload}>⬇ Download PNG</button>
                </div>

                {/* Card captured as image */}
                <div ref={cardRef} style={{
                    background: 'linear-gradient(135deg, #c084fc 0%, #a855f7 35%, #9333ea 65%, #7c3aed 100%)',
                    padding: '36px',
                    borderRadius: '20px',
                }}>
                    <div className="editor-window">

                        <div className="editor-titlebar">
                            <div className="editor-dots">
                                <div className="editor-dot red" />
                                <div className="editor-dot yellow" />
                                <div className="editor-dot green" />
                            </div>
                            <span className="editor-title">{filename}</span>
                        </div>

                        <div className="editor-code">
                            {lines.map((line, i) => (
                                <div key={i} className="code-line">
                                    {highlightLine(line)}
                                </div>
                            ))}
                        </div>

                        <div className="editor-watermark">
                            <div className="wm-logo">P</div>
                            <div className="wm-text">portkey.ai &nbsp;·&nbsp; <span>AI Gateway</span></div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
