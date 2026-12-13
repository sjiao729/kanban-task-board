import { PRIORITIES } from '../constants';

const CONTROL_CLASSES =
    'h-9 rounded-md border border-transparent bg-surface px-3 text-sm text-ink ' +
    'focus:outline-none focus:ring-2 focus:ring-accent-tint';

function FilterBar({
    filters,
    members,
    hasActiveFilters,
    refreshing,
    matchCount,
    onChange,
    onClear,
})
{
    let status = '';
    if (refreshing)
    {
        status = 'Updating...';
    }
    else if (hasActiveFilters)
    {
        status = `${matchCount} matching ${matchCount === 1 ? 'task' : 'tasks'}`;
    }

    return (
        <div role="search" className="flex w-full flex-wrap items-center gap-3 md:w-auto">
            <input
                type="search"
                aria-label="Search tasks"
                value={filters.search}
                onChange={(e) => onChange({ search: e.target.value })}
                placeholder="Search by title"
                maxLength={100}
                className={`${CONTROL_CLASSES} w-56 placeholder:text-ink-muted sm:w-56`}
            />
            <select
                aria-label="Filter by priority"
                value={filters.priority}
                onChange={(e) => onChange({ priority: e.target.value })}
                className={`${CONTROL_CLASSES} min-w-0 flex-1 sm:flex-none`}
            >
                <option value="">All priorities</option>
                {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.label}
                    </option>
                ))}
            </select>
            <select
                aria-label="Filter by assignee"
                value={filters.assignee}
                onChange={(e) => onChange({ assignee: e.target.value })}
                className={`${CONTROL_CLASSES} min-w-0 flex-1 sm:flex-none`}
            >
                <option value="">Any assignee</option>
                <option value="unassigned">Unassigned</option>
                {members.map((member) => (
                    <option key={member.id} value={member.id}>
                        {member.name}
                    </option>
                ))}
            </select>
            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={onClear}
                    className="h-9 border-accent-tint/50 bg-transparent px-3 text-surface hover:bg-accent-hover"
                >
                    Clear filters
                </button>
            )}
            <span aria-live="polite" className="text-sm text-accent-tint">
                {status}
            </span>
        </div>
    );
}

export default FilterBar;