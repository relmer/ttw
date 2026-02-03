<script lang="ts">
    import { onMount } from "svelte";
    import GameCard from "./GameCard.svelte";
    import GameFilters from "./GameFilters.svelte";
    import LoadingSkeleton from "./LoadingSkeleton.svelte";
    import ErrorMessage from "./ErrorMessage.svelte";
    import EmptyState from "./EmptyState.svelte";
    import type { Game, Category, Publisher } from "../types/game";

    let { games = $bindable([]) }: { games?: Game[] } = $props();
    let loading = $state(true);
    let error = $state<string | null>(null);
    
    // Filter state
    let categories = $state<Category[]>([]);
    let publishers = $state<Publisher[]>([]);
    let selectedCategoryId = $state<number | null>(null);
    let selectedPublisherId = $state<number | null>(null);
    let filtersLoading = $state(true);

    // Derived state
    let isFiltered = $derived(selectedCategoryId !== null || selectedPublisherId !== null);

    const fetchGames = async () => {
        loading = true;
        try {
            // Build URL with filter params
            const params = new URLSearchParams();
            if (selectedCategoryId !== null) {
                params.set('category_id', selectedCategoryId.toString());
            }
            if (selectedPublisherId !== null) {
                params.set('publisher_id', selectedPublisherId.toString());
            }
            
            const queryString = params.toString();
            const url = queryString ? `/api/games?${queryString}` : '/api/games';
            
            const response = await fetch(url);
            if(response.ok) {
                games = await response.json();
            } else {
                error = `Failed to fetch data: ${response.status} ${response.statusText}`;
            }
        } catch (err) {
            error = `Error: ${err instanceof Error ? err.message : String(err)}`;
        } finally {
            loading = false;
        }
    };

    const fetchFiltersData = async () => {
        filtersLoading = true;
        try {
            const [categoriesRes, publishersRes] = await Promise.all([
                fetch('/api/categories'),
                fetch('/api/publishers')
            ]);
            
            if (categoriesRes.ok) {
                categories = await categoriesRes.json();
            }
            if (publishersRes.ok) {
                publishers = await publishersRes.json();
            }
        } catch (err) {
            console.error('Failed to load filter options:', err);
        } finally {
            filtersLoading = false;
        }
    };

    const handleFilterChange = (categoryId: number | null, publisherId: number | null) => {
        selectedCategoryId = categoryId;
        selectedPublisherId = publisherId;
        
        // Update URL for bookmarkability
        const params = new URLSearchParams(window.location.search);
        if (categoryId !== null) {
            params.set('category_id', categoryId.toString());
        } else {
            params.delete('category_id');
        }
        if (publisherId !== null) {
            params.set('publisher_id', publisherId.toString());
        } else {
            params.delete('publisher_id');
        }
        
        const newUrl = params.toString() 
            ? `${window.location.pathname}?${params.toString()}`
            : window.location.pathname;
        window.history.replaceState({}, '', newUrl);
        
        // Fetch games with new filters
        fetchGames();
    };

    const initializeFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        const categoryParam = params.get('category_id');
        const publisherParam = params.get('publisher_id');
        
        if (categoryParam) {
            selectedCategoryId = parseInt(categoryParam);
        }
        if (publisherParam) {
            selectedPublisherId = parseInt(publisherParam);
        }
    };

    onMount(() => {
        initializeFromUrl();
        fetchFiltersData();
        fetchGames();
    });
</script>

<div>
    <h2 class="text-2xl font-medium mb-6 text-slate-100">Featured Games</h2>
    
    {#if !filtersLoading}
        <GameFilters
            {categories}
            {publishers}
            {selectedCategoryId}
            {selectedPublisherId}
            onFilterChange={handleFilterChange}
        />
    {/if}
    
    <div aria-live="polite" aria-atomic="true">
        {#if loading}
            <LoadingSkeleton count={6} />
        {:else if error}
            <ErrorMessage error={error} />
        {:else if games.length === 0}
            <EmptyState message={isFiltered ? "No games match the selected filters." : "No games available at the moment."} />
        {:else}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="games-grid" role="list" aria-label="Featured games">
                {#each games as game (game.id)}
                    <div role="listitem">
                        <GameCard {game} />
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>