export default function WeekSelector({ weeks, selected, onSelect }) {
    return (
        <div className="week-selector">
            <span className="week-selector-label">Week</span>
            {weeks.map(w => (
                <button
                    key={w}
                    className={`week-btn ${w === selected ? 'active' : ''}`}
                    onClick={() => onSelect(w)}
                >
                    {w.replace('week-', 'Week ')}
                </button>
            ))}
        </div>
    );
}
