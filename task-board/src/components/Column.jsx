import { useDroppable } from '@dnd-kit/core';
import DraggableTaskCard from './DraggableTaskCard';

function Column({ column, tasks, members, onChangeAssignees, onDeleteTask })
{
    const { setNodeRef, isOver } = useDroppable({ id: column.id });

    return (
        <section
            ref={setNodeRef}
            className={`flex min-w-60 flex-1 flex-col rounded-xl p-3 transition-colors ${
                isOver ? 'bg-accent-tint' : 'bg-column'
            }`}
        >
            <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-ink">
                    {column.title}
                </h2>
                <span className="rounded-full bg-surface/70 px-2 py-0.5 text-xs font-medium text-ink-muted">
                    {tasks.length}
                </span>
            </div>
            <div className="flex flex-1 flex-col gap-2.5">
                {tasks.length === 0 && (
                    <p className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-sm text-ink-muted">
                        No tasks
                    </p>
                )}
                {tasks.map((task) => (
                    <DraggableTaskCard
                        key={task.id}
                        task={task}
                        members={members}
                        onChangeAssignees={onChangeAssignees}
                        onDelete={onDeleteTask}
                    />
                ))}
            </div>
        </section>
    );
}

export default Column;