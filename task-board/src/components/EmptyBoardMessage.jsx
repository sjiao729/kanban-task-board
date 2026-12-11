function EmptyBoardMessage()
{
    return (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="flex max-w-xs items-center gap-4 rounded-xl border border-line bg-surface/90 px-5 py-4 text-center shadow-card md:text-left">
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="hidden size-6 shrink-0 text-accent md:block"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                <div>
                    <p className="text-sm font-semibold text-ink">
                        Your board is empty
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                        Add your first task with the New task form in the
                        sidebar.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default EmptyBoardMessage;