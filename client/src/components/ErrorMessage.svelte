<script lang="ts">
    let { error }: { error: string } = $props();
</script>

<div 
    class="text-center py-12 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700"
    role="alert"
    aria-live="assertive"
    data-testid="error-message"
>
    <p class="text-red-400">{error}</p>
</div>
