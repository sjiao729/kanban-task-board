import { useState } from 'react';
import { MEMBER_COLORS, MEMBER_COLOR_CLASSES } from '../constants';
import Avatar from './Avatar';

function TeamPanel({ members, onAddMember, onRemoveMember })
{
    const [name, setName] = useState('');
    const [color, setColor] = useState(MEMBER_COLORS[0].id);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed)
        {
            return;
        }

        setSubmitting(true);
        const success = await onAddMember({ name: trimmed, color });
        setSubmitting(false);

        if (success)
        {
            setName('');
        }
    };

    const handleRemove = (member) =>
    {
        const confirmed = window.confirm(
            `Remove ${member.name} from the team? They will be unassigned from all tasks.`
        );
        if (confirmed)
        {
            onRemoveMember(member.id);
        }
    };

    return (
        <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Team
            </h2>
            {members.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs text-ink-muted">
                    No team members yet.
                </p>
            ) : (
                <ul className="space-y-1">
                    {members.map((member) => (
                        <li
                            key={member.id}
                            className="flex items-center gap-2.5 py-1"
                        >
                            <Avatar member={member} />
                            <span className="min-w-0 flex-1 truncate text-sm text-ink">
                                {member.name}
                            </span>
                            <button
                                type="button"
                                aria-label={`Remove ${member.name}`}
                                onClick={() => handleRemove(member)}
                                className="flex size-7 items-center justify-center border-transparent bg-transparent p-0 text-ink-muted hover:bg-column hover:text-ink"
                            >
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 16 16"
                                    className="size-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                >
                                    <path d="M4 4l8 8M12 4l-8 8" />
                                </svg>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <div>
                    <label htmlFor="member-name" className="field-label">
                        Add a member
                    </label>
                    <input
                        id="member-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        maxLength={50}
                        className="w-full"
                    />
                </div>
                <fieldset className="min-w-0">
                    <legend className="field-label">Color</legend>
                    <div className="flex gap-2.5">
                        {MEMBER_COLORS.map((option) => (
                            <label key={option.id} className="cursor-pointer">
                                <input
                                    type="radio"
                                    name="member-color"
                                    value={option.id}
                                    checked={color === option.id}
                                    onChange={() => setColor(option.id)}
                                    className="peer sr-only"
                                />
                                <span className="sr-only">{option.label}</span>
                                <span
                                    aria-hidden="true"
                                    className={`block size-7 rounded-full border border-ink/10 ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent ${MEMBER_COLOR_CLASSES[option.id]}`}
                                />
                            </label>
                        ))}
                    </div>
                </fieldset>
                <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full"
                >
                    {submitting ? 'Adding...' : 'Add member'}
                </button>
            </form>
        </section>
    );
}

export default TeamPanel;