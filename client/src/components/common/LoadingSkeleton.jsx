const LoadingSkeleton = ({ rows = 4, type = 'card' }) => {
  if (type === 'table') {
    return (
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="skeleton h-4 w-1/4"></div>
            <div className="skeleton h-4 w-1/6"></div>
            <div className="skeleton h-4 w-1/6"></div>
            <div className="skeleton h-4 w-1/6"></div>
            <div className="skeleton h-4 w-1/6"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'stats') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="card">
            <div className="skeleton h-4 w-1/2 mb-3"></div>
            <div className="skeleton h-8 w-3/4 mb-2"></div>
            <div className="skeleton h-3 w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card">
          <div className="skeleton h-5 w-1/3 mb-4"></div>
          <div className="skeleton h-32 w-full mb-3"></div>
          <div className="skeleton h-4 w-2/3"></div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
