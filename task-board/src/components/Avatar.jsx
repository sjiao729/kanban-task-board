import { MEMBER_COLOR_CLASSES } from '../constants';

const SIZE_CLASSES = {
    sm: 'size-6 text-[10px]',
    md: 'size-7 text-xs',
};

function getInitials(name)
{
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
}

function Avatar({ member, size = 'md', className = '' })
{
    const colorClasses =
        MEMBER_COLOR_CLASSES[member.color] ?? 'bg-column text-ink-muted';

    return (
        <span
            role="img"
            aria-label={member.name}
            title={member.name}
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${SIZE_CLASSES[size]} ${colorClasses} ${className}`}
        >
            {getInitials(member.name)}
        </span>
    );
}

export default Avatar;