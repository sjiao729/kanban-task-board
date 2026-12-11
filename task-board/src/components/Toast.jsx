import { useEffect, useState } from 'react';

const DISMISS_AFTER_MS = 6000;

function Toast({ message, onDismiss })
{
    const [paused, setPaused] = useState(false);

    useEffect(() =>
    {
        if (paused)
        {
            return undefined;
        }

        const timer = setTimeout(onDismiss, DISMISS_AFTER_MS);
        return () =>
        {
            clearTimeout(timer);
        };
    }, [paused, onDismiss]);

    return (
        <div
            role="alert"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="fixed inset-x-4 bottom-4 z-50 flex animate-toast-in items-start gap-3 rounded-lg border border-danger/30 bg-danger-tint py-3 pl-4 pr-2 text-sm text-danger shadow-lift motion-reduce:animate-none sm:left-auto sm:right-4 sm:max-w-sm"
        >
            <p className="flex-1 pt-0.5">{message}</p>
            <button
                type="button"
                aria-label="Dismiss error"
                onClick={onDismiss}
                className="flex size-7 shrink-0 items-center justify-center border-transparent bg-transparent p-0 text-danger hover:bg-danger/10"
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
        </div>
    );
}

export default Toast;