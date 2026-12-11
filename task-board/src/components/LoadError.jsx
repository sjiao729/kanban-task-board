function LoadError({ message, onRetry })
{
    return (
        <div
            role="alert"
            className="mx-auto mt-16 max-w-sm rounded-xl border border-danger/30 bg-danger-tint px-6 py-5 text-center"
        >
            <h2 className="text-sm font-semibold text-danger">
                Unable to load your board
            </h2>
            <p className="mt-1 text-xs text-danger">{message}</p>
            <button type="button" onClick={onRetry} className="mt-4">
                Try again
            </button>
        </div>
    );
}

export default LoadError;