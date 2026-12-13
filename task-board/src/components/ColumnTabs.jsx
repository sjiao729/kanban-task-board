import { useDroppable } from '@dnd-kit/core';

function ColumnTab({ column, count, selected, isDragging, dropId, onSelect })
{
    const { setNodeRef, isOver } = useDroppable({ id: dropId });

    let stateClasses = 'border-transparent bg-transparent text-ink-muted';
    if (isOver)
    {
        stateClasses = 'border-accent bg-accent-tint text-accent-hover';
    }
    else if (selected)
    {
        stateClasses = 'border-line bg-surface text-ink shadow-card';
    }
    else if (isDragging)
    {
        stateClasses =
            'border-dashed border-accent/50 bg-transparent text-accent-hover';
    }

    return (
        <button
            ref={setNodeRef}
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-xs font-medium transition-colors ${stateClasses}`}
        >
            <span className="max-w-full truncate">{column.title}</span>
            <span className="text-[10px] font-semibold">{count}</span>
        </button>
    );
}

function ColumnTabs({
    columns,
    tasks,
    activeColumnId,
    isDragging,
    tabPrefix,
    onSelect,
})
{
    return (
        <div
            role="group"
            aria-label="Board columns"
            className="sticky top-0 z-10 -mx-4 mb-3 flex gap-1.5 bg-page px-4 pb-2 pt-1"
        >
            {columns.map((column) => (
                <ColumnTab
                    key={column.id}
                    column={column}
                    count={tasks.filter((t) => t.status === column.id).length}
                    selected={column.id === activeColumnId}
                    isDragging={isDragging}
                    dropId={`${tabPrefix}${column.id}`}
                    onSelect={() => onSelect(column.id)}
                />
            ))}
        </div>
    );
}

export default ColumnTabs;