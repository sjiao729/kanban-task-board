import { PRIORITIES } from '../constants';
import Avatar from './Avatar';
import AssignMenu from './AssignMenu';

const PRIORITY_STYLES = {
    high: { edge: 'border-l-priority-high', label: 'text-danger' },
    normal: { edge: 'border-l-priority-normal', label: 'text-ink-muted' },
    low: { edge: 'border-l-priority-low', label: 'text-ink-muted' },
};

const MAX_AVATARS = 3;

function formatDueDate(isoDate)
{
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const options = { month: 'short', day: 'numeric' };
    if (year !== new Date().getFullYear())
    {
        options.year = 'numeric';
    }
    return date.toLocaleDateString('en-US', options);
}

function TaskCard({ task, members, onChangeAssignees, isOverlay = false })
{
    const assignees = members.filter((m) => task.assignee_ids.includes(m.id));
    const visibleAssignees = assignees.slice(0, MAX_AVATARS);
    const hiddenCount = assignees.length - visibleAssignees.length;
    const priority = PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.normal;
    const priorityLabel =
        PRIORITIES.find((p) => p.id === task.priority)?.label ?? task.priority;

    const toggleAssignee = (memberId) =>
    {
        const next = task.assignee_ids.includes(memberId)
            ? task.assignee_ids.filter((id) => id !== memberId)
            : [...task.assignee_ids, memberId];
        onChangeAssignees(task.id, next);
    };

    const liftClasses = isOverlay ? 'rotate-1 shadow-lift' : 'shadow-card';

    return (
        <article
            className={`rounded-lg border border-l-4 border-line bg-surface p-3 ${priority.edge} ${liftClasses}`}
        >
            <h3 className="text-sm font-medium leading-snug text-ink">
                {task.title}
            </h3>
            {task.description && (
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                    {task.description}
                </p>
            )}
            <div className="mt-3 flex items-center gap-2 text-xs">
                <span className={`font-medium ${priority.label}`}>
                    {priorityLabel}
                </span>
                {task.due_date && (
                    <>
                        <span aria-hidden="true" className="text-line">
                            •
                        </span>
                        <span className="text-ink-muted">
                            Due {formatDueDate(task.due_date)}
                        </span>
                    </>
                )}
                <div className="ml-auto flex items-center gap-2">
                    {assignees.length > 0 && (
                        <div className="flex -space-x-1.5">
                            {visibleAssignees.map((member) => (
                                <Avatar
                                    key={member.id}
                                    member={member}
                                    className="ring-2 ring-surface"
                                />
                            ))}
                            {hiddenCount > 0 && (
                                <span className="inline-flex size-7 items-center justify-center rounded-full bg-column text-[10px] font-semibold text-ink-muted ring-2 ring-surface">
                                    +{hiddenCount}
                                </span>
                            )}
                        </div>
                    )}
                    {members.length > 0 && (
                        <AssignMenu
                            members={members}
                            selectedIds={task.assignee_ids}
                            onToggle={toggleAssignee}
                        />
                    )}
                </div>
            </div>
        </article>
    );
}

export default TaskCard;