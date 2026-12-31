<script>
    export let subTitle;
    export let title = "AniPeak";
</script>

<svelte:head>
    <title>{subTitle ? `${subTitle} - ${title}` : title}</title>
</svelte:head>