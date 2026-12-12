import { useCallback } from 'react';
import { useDraggable } from '@dnd-kit/core';
import TaskCard from './TaskCard';

function DraggableTaskCard({ task, members, onChangeAssignees, onDelete })
{
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        isDragging,
    } = useDraggable({ id: task.id });

    const setRefs = useCallback(
        (node) =>
        {
            setNodeRef(node);
            setActivatorNodeRef(node);
        },
        [setNodeRef, setActivatorNodeRef]
    );

    return (
        <div
            ref={setRefs}
            {...attributes}
            {...listeners}
            className={`cursor-grab rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isDragging ? 'opacity-40' : ''
            }`}
        >
            <TaskCard
                task={task}
                members={members}
                onChangeAssignees={onChangeAssignees}
                onDelete={onDelete}
            />
        </div>
    );
}

export default DraggableTaskCard;