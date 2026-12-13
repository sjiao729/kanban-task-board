import { COLUMNS } from '../constants';

const CARDS_PER_COLUMN = [2, 3, 1, 1];

function SkeletonCard()
{
    return (
        <div className="rounded-lg border border-l-4 border-line bg-surface p-3 shadow-card">
            <div className="h-3 w-3/4 rounded bg-column" />
            <div className="mt-2 h-2.5 w-1/2 rounded bg-column" />
            <div className="mt-4 flex items-center justify-between">
                <div className="h-2.5 w-14 rounded bg-column" />
                <div className="size-7 rounded-full bg-column" />
            </div>
        </div>
    );
}

function BoardSkeleton()
{
    return (
        <div
            role="status"
            className="flex min-h-full gap-4 overflow-x-auto"
        >
            <span className="sr-only">Loading your board...</span>
            {COLUMNS.map((column, index) => (
                <section
                    key={column.id}
                    className={`min-w-60 flex-1 flex-col rounded-xl bg-column p-3 ${
                        index === 0 ? 'flex' : 'hidden md:flex'
                    }`}
                >
                    <h2 className="mb-3 px-1 text-sm font-semibold text-ink">
                        {column.title}
                    </h2>
                    <div className="flex animate-pulse flex-col gap-2.5 motion-reduce:animate-none">
                        {Array.from({ length: CARDS_PER_COLUMN[index] ?? 1 }).map(
                            (_, cardIndex) => (
                                <SkeletonCard key={cardIndex} />
                            )
                        )}
                    </div>
                </section>
            ))}
        </div>
    );
}

export default BoardSkeleton;