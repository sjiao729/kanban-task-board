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
import Column from './Column';
import TaskCard from './TaskCard';

function detectCollision(args)
{
    const pointerHits = pointerWithin(args);
    return pointerHits.length > 0 ? pointerHits : rectIntersection(args);
}

function Board({ tasks, members, onMoveTask, onChangeAssignees, onDeleteTask })
{
    const [activeTask, setActiveTask] = useState(null);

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
            onMoveTask(active.id, over.id);
        }
    };

    const handleDragCancel = () =>
    {
        setActiveTask(null);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={detectCollision}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            <div className="flex min-h-full gap-4 overflow-x-auto">
                {COLUMNS.map((column) => (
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