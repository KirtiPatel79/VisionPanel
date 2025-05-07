import { Button } from "@/components/ui/button";

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const renderPagination = () => {
    const pageButtons = [];
    const maxPagesToShow = 3;

    pageButtons.push(
      <Button
        key="prev"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        variant="outline"
        size="sm"
      >
        Previous
      </Button>
    );

    pageButtons.push(
      <Button
        key="page-1"
        onClick={() => onPageChange(1)}
        variant={currentPage === 1 ? "default" : "outline"}
        size="sm"
      >
        1
      </Button>
    );

    if (totalPages <= maxPagesToShow + 1) {
      for (let i = 2; i < totalPages; i++) {
        pageButtons.push(
          <Button
            key={`page-${i}`}
            onClick={() => onPageChange(i)}
            variant={currentPage === i ? "default" : "outline"}
            size="sm"
          >
            {i}
          </Button>
        );
      }
    } else {
      if (currentPage <= maxPagesToShow) {
        for (let i = 2; i <= maxPagesToShow; i++) {
          pageButtons.push(
            <Button
              key={`page-${i}`}
              onClick={() => onPageChange(i)}
              variant={currentPage === i ? "default" : "outline"}
              size="sm"
            >
              {i}
            </Button>
          );
        }
        pageButtons.push(<span key="ellipsis-before-last" className="px-3 py-1">...</span>);
      } else if (currentPage > maxPagesToShow && currentPage < totalPages) {
        pageButtons.push(<span key="ellipsis-start" className="px-3 py-1">...</span>);
        pageButtons.push(
          <Button
            key={`page-current-${currentPage}`}
            onClick={() => onPageChange(currentPage)}
            variant="default"
            size="sm"
          >
            {currentPage}
          </Button>
        );
        if (currentPage < totalPages - 1) {
          pageButtons.push(<span key="ellipsis-before-last" className="px-3 py-1">...</span>);
        }
      } else {
        pageButtons.push(<span key="ellipsis-start" className="px-3 py-1">...</span>);
      }
    }

    if (totalPages > 1 && currentPage !== totalPages) {
      pageButtons.push(
        <Button
          key={`page-last-${totalPages}`}
          onClick={() => onPageChange(totalPages)}
          variant={currentPage === totalPages ? "default" : "outline"}
          size="sm"
        >
          {totalPages}
        </Button>
      );
    }

    pageButtons.push(
      <Button
        key="next"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        variant="outline"
        size="sm"
      >
        Next
      </Button>
    );

    return pageButtons;
  };

  return (
    <div className="mt-4 flex justify-center items-center gap-2">
      {renderPagination()}
    </div>
  );
}