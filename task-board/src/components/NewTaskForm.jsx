import { useState } from 'react';
import { PRIORITIES } from '../constants';
import Avatar from './Avatar';

function NewTaskForm({ members, onAddTask })
{
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('normal');
    const [dueDate, setDueDate] = useState('');
    const [assigneeIds, setAssigneeIds] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const toggleAssignee = (memberId) =>
    {
        setAssigneeIds((prev) =>
            prev.includes(memberId)
                ? prev.filter((id) => id !== memberId)
                : [...prev, memberId]
        );
    };

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        const trimmedTitle = title.trim();
        if (!trimmedTitle)
        {
            return;
        }

        const validAssigneeIds = assigneeIds.filter((id) =>
            members.some((m) => m.id === id)
        );

        setSubmitting(true);
        const success = await onAddTask({
            title: trimmedTitle,
            description: description.trim(),
            priority,
            dueDate,
            assigneeIds: validAssigneeIds,
        });
        setSubmitting(false);

        if (success)
        {
            setTitle('');
            setDescription('');
            setPriority('normal');
            setDueDate('');
            setAssigneeIds([]);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="task-title" className="field-label">
                    Title
                </label>
                <input
                    id="task-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What needs doing?"
                    className="w-full"
                />
            </div>
            <div>
                <label htmlFor="task-description" className="field-label">
                    Description
                </label>
                <textarea
                    id="task-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional"
                    className="w-full resize-y"
                />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor="task-priority" className="field-label">
                        Priority
                    </label>
                    <select
                        id="task-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full"
                    >
                        {PRIORITIES.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="task-due" className="field-label">
                        Due date
                    </label>
                    <input
                        id="task-due"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full min-w-0"
                    />
                </div>
            </div>
            <fieldset className="min-w-0">
                <legend className="field-label">Assign to</legend>
                {members.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                        Add a team member to assign tasks.
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {members.map((member) =>
                        {
                            const selected = assigneeIds.includes(member.id);
                            return (
                                <button
                                    key={member.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => toggleAssignee(member.id)}
                                    className={`flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2.5 text-xs transition-colors ${
                                        selected
                                            ? 'border-accent bg-accent-tint font-medium text-accent-hover'
                                            : 'hover:bg-column'
                                    }`}
                                >
                                    <Avatar member={member} size="sm" />
                                    {member.name}
                                    {selected && <span aria-hidden="true">✓</span>}
                                </button>
                            );
                        })}
                    </div>
                )}
            </fieldset>
            <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full"
            >
                {submitting ? 'Adding...' : 'Add Task'}
            </button>
        </form>
    );
}

export default NewTaskForm;