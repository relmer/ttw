<script lang="ts">
    import type { Category, Publisher } from '../types/game';

    interface Props {
        categories: Category[];
        publishers: Publisher[];
        selectedCategoryId: number | null;
        selectedPublisherId: number | null;
        onFilterChange: (categoryId: number | null, publisherId: number | null) => void;
    }

    let { 
        categories, 
        publishers, 
        selectedCategoryId, 
        selectedPublisherId, 
        onFilterChange 
    }: Props = $props();

    let hasActiveFilters = $derived(selectedCategoryId !== null || selectedPublisherId !== null);

    function handleCategoryChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        const value = target.value ? parseInt(target.value) : null;
        onFilterChange(value, selectedPublisherId);
    }

    function handlePublisherChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        const value = target.value ? parseInt(target.value) : null;
        onFilterChange(selectedCategoryId, value);
    }

    function clearFilters() {
        onFilterChange(null, null);
    }
</script>

<div class="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-700/50" data-testid="game-filters">
    <div class="flex-1">
        <label for="category-filter" class="block text-sm font-medium text-slate-300 mb-1">Category</label>
        <select
            id="category-filter"
            class="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            value={selectedCategoryId ?? ''}
            onchange={handleCategoryChange}
            data-testid="category-filter"
        >
            <option value="">All Categories</option>
            {#each categories as category (category.id)}
                <option value={category.id}>{category.name}</option>
            {/each}
        </select>
    </div>

    <div class="flex-1">
        <label for="publisher-filter" class="block text-sm font-medium text-slate-300 mb-1">Publisher</label>
        <select
            id="publisher-filter"
            class="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            value={selectedPublisherId ?? ''}
            onchange={handlePublisherChange}
            data-testid="publisher-filter"
        >
            <option value="">All Publishers</option>
            {#each publishers as publisher (publisher.id)}
                <option value={publisher.id}>{publisher.name}</option>
            {/each}
        </select>
    </div>

    {#if hasActiveFilters}
        <div class="flex items-end">
            <button
                type="button"
                class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg transition-colors duration-200 focus:ring-2 focus:ring-blue-500"
                onclick={clearFilters}
                data-testid="clear-filters-button"
            >
                Clear Filters
            </button>
        </div>
    {/if}
</div>
