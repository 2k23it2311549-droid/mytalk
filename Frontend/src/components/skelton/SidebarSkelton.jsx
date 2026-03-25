const SidebarSkelton = () => {
    const skeletonItems = Array(8).fill(null);

    return (
        <aside className="h-full w-20 lg:w-72 flex flex-col bg-surface-primary border-r border-border-subtle">
            {/* Header skeleton */}
            <div className="p-3 lg:p-4 border-b border-border-subtle">
                <div className="flex items-center gap-2 mb-3">
                    <div className="skeleton w-8 h-8 rounded-lg" />
                    <div className="hidden lg:block skeleton h-4 w-16 rounded" />
                </div>
                <div className="hidden lg:block skeleton h-3 w-24 rounded" />
            </div>

            {/* Users skeleton */}
            <div className="flex-1 overflow-y-auto py-2 px-2">
                {skeletonItems.map((_, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2.5 mb-1">
                        <div className="skeleton w-10 h-10 rounded-full flex-shrink-0" />
                        <div className="hidden lg:flex flex-col gap-1.5 flex-1">
                            <div className="skeleton h-3.5 w-28 rounded" />
                            <div className="skeleton h-2.5 w-16 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default SidebarSkelton;