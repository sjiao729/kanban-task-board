import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar';

function AssignMenu({ members, selectedIds, onToggle })
{
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() =>
    {
        if (!open)
        {
            return undefined;
        }

        const handlePointerDown = (e) =>
        {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            )
            {
                setOpen(false);
            }
        };

        const handleKeyDown = (e) =>
        {
            if (e.key === 'Escape')
            {
                setOpen(false);
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () =>
        {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-haspopup="true"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="h-7 px-2 text-xs"
            >
                Assign
            </button>
            {open && (
                <div className="absolute right-0 z-20 mt-1 w-52 rounded-lg border border-line bg-surface p-1.5 shadow-lift">
                    {members.map((member) => (
                        <label
                            key={member.id}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-column"
                        >
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(member.id)}
                                onChange={() => onToggle(member.id)}
                            />
                            <Avatar member={member} size="sm" />
                            <span className="truncate">{member.name}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AssignMenu;