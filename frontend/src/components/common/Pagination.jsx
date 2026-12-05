const Pagination = ({ page, totalPages, onPageChange, disabled = false }) => {
  if (totalPages <= 1) return null;

  const handlePrev = () => {
    if (page > 1) onPageChange(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) onPageChange(page + 1);
  };

  return (
    <div className="w-full flex items-center justify-center gap-4 py-4">
      <button
        onClick={handlePrev}
        disabled={disabled || page === 1}
        className="btn-secondary btn-sm disabled:opacity-40 disabled:cursor-not-allowed"
        type="button"
      >
        Previous
      </button>
      <span className="text-sm font-medium text-muted-text">
        Page {page} of {totalPages}
      </span>
      <button
        onClick={handleNext}
        disabled={disabled || page === totalPages}
        className="btn-secondary btn-sm disabled:opacity-40 disabled:cursor-not-allowed"
        type="button"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
