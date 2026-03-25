const MessagesSkelton = () => {
    const skeletonMessages = Array(6).fill(null);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-4"
             style={{ background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)' }}>
            {skeletonMessages.map((_, idx) => (
                <div key={idx} className={`flex ${idx % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                    <div className={`flex items-end gap-2 max-w-[60%] ${idx % 2 !== 0 ? 'flex-row-reverse' : ''}`}>
                        <div className="skeleton w-7 h-7 rounded-full flex-shrink-0" />
                        <div className="space-y-1.5">
                            <div className="skeleton h-12 w-48 rounded-2xl" />
                            <div className={`skeleton h-2 w-12 rounded ${idx % 2 !== 0 ? 'ml-auto' : ''}`} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MessagesSkelton;