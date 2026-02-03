<script lang="ts">
    let {
        currentPage,
        totalPages,
        onPageChange
    }: {
        currentPage: number;
        totalPages: number;
        onPageChange: (page: number) => void;
    } = $props();

    // Generate array of page numbers to display
    let pageNumbers = $derived(() => {
        const pages: (number | '...')[] = [];
        const maxVisible = 5;
        
        if (totalPages <= maxVisible) {
            // Show all pages if few enough
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);
            
            if (currentPage > 3) {
                pages.push('...');
            }
            
            // Show pages around current
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            
            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
            
            if (currentPage < totalPages - 2) {
                pages.push('...');
            }
            
            // Always show last page
            pages.push(totalPages);
        }
        
        return pages;
    });

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages && page !== currentPage) {
            onPageChange(page);
        }
    };
</script>

{#if totalPages > 1}
    <nav aria-label="Pagination" class="flex justify-center items-center gap-2 mt-8" data-testid="pagination">
        <!-- Previous button -->
        <button
            onclick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            class="px-3 py-2 rounded-lg bg-slate-700 text-slate-200 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Go to previous page"
            data-testid="pagination-prev"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
        </button>

        <!-- Page numbers -->
        {#each pageNumbers() as page}
            {#if page === '...'}
                <span class="px-3 py-2 text-slate-400" aria-hidden="true">...</span>
            {:else}
                <button
                    onclick={() => goToPage(page)}
                    class="px-4 py-2 rounded-lg transition-colors {currentPage === page 
                        ? 'bg-blue-600 text-white font-medium' 
                        : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}"
                    aria-label="Go to page {page}"
                    aria-current={currentPage === page ? 'page' : undefined}
                    data-testid="pagination-page-{page}"
                >
                    {page}
                </button>
            {/if}
        {/each}

        <!-- Next button -->
        <button
            onclick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            class="px-3 py-2 rounded-lg bg-slate-700 text-slate-200 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Go to next page"
            data-testid="pagination-next"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
            </svg>
        </button>
    </nav>
{/if}
