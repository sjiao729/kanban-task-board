import { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    pointerWithin,
    rectIntersection,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { COLUMNS } from '../constants';
import { useMediaQuery } from '../hooks/useMediaQuery';
import Column from './Column';
import ColumnTabs from './ColumnTabs';
import TaskCard from './TaskCard';

const TAB_PREFIX = 'tab:';

function detectCollision(args)
{
    const pointerHits = pointerWithin(args);
    return pointerHits.length > 0 ? pointerHits : rectIntersection(args);
}

function Board({
    tasks,
    members,
    onMoveTask,
    onChangeAssignees,
    onDeleteTask,
})
{
    const isDesktop = useMediaQuery('(min-width: 768px)');
    const [activeTask, setActiveTask] = useState(null);
    const [activeColumnId, setActiveColumnId] = useState(COLUMNS[0].id);

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 200, tolerance: 8 },
        }),
        useSensor(KeyboardSensor)
    );

    const handleDragStart = (event) =>
    {
        const task = tasks.find((t) => t.id === event.active.id);
        setActiveTask(task ?? null);
    };

    const handleDragEnd = (event) =>
    {
        setActiveTask(null);
        const { active, over } = event;
        if (over)
        {
            const overId = String(over.id);
            const targetId = overId.startsWith(TAB_PREFIX)
                ? overId.slice(TAB_PREFIX.length)
                : overId;
            onMoveTask(active.id, targetId);
        }
    };

    const handleDragCancel = () =>
    {
        setActiveTask(null);
    };

    const visibleColumns = isDesktop
        ? COLUMNS
        : COLUMNS.filter((column) => column.id === activeColumnId);

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={detectCollision}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            {!isDesktop && (
                <>
                    <ColumnTabs
                        columns={COLUMNS}
                        tasks={tasks}
                        activeColumnId={activeColumnId}
                        isDragging={activeTask !== null}
                        tabPrefix={TAB_PREFIX}
                        onSelect={setActiveColumnId}
                    />
                    {tasks.length > 0 && (
                        <p className="mb-3 text-xs text-ink-muted">
                            Press and hold a card, then drag it onto a tab to
                            move it.
                        </p>
                    )}
                </>
            )}
            <div className="flex min-h-full gap-4 md:overflow-x-auto">
                {visibleColumns.map((column) => (
                    <Column
                        key={column.id}
                        column={column}
                        tasks={tasks.filter((task) => task.status === column.id)}
                        members={members}
                        onChangeAssignees={onChangeAssignees}
                        onDeleteTask={onDeleteTask}
                    />
                ))}
            </div>
            <DragOverlay>
                {activeTask ? (
                    <TaskCard
                        task={activeTask}
                        members={members}
                        onChangeAssignees={onChangeAssignees}
                        isOverlay
                    />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

export default Board;