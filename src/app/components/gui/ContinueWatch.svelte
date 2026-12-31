<script>
    export let onPlay;
    let last = null;
    try { last = JSON.parse(localStorage.getItem("lastWatch")); } catch {}
    const close = () => { localStorage.removeItem("lastWatch"); last = null; };
</script>

{#if last?.release && last.currentEpisode}
    <div class="continue">
        <img src={last.release.image} alt="" />
        <div>
            <small>Продолжить просмотр</small>
            <b>{last.release.title_ru}</b>
            <span>{last.currentEpisode.name || `${last.currentEpisode.position} серия`}</span>
        </div>
        <button class="play" aria-label="Смотреть" onclick={() => onPlay({ ...last, resume: true, availableQuality: {} })}>▶</button>
        <button aria-label="Скрыть" onclick={close}>✕</button>
    </div>
{/if}

<style>
    .continue { position: fixed; left: 0; right: 0; bottom: 30px; margin: 0 auto; width: min(520px, calc(100% - 220px));
        display: flex; align-items: center; gap: 14px; padding: 8px 14px 8px 8px; border-radius: 48px; z-index: 45;
        background: var(--alt-background-color); box-shadow: 0 8px 28px #000a; animation: up .45s cubic-bezier(.3,1.4,.5,1); }
    :global(.nav-island) .continue { bottom: 96px; }
    img { width: 68px; height: 68px; border-radius: 50%; object-fit: cover; }
    div div { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    b { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--main-text-color); }
    small, span { color: var(--secondary-text-color); font-size: 13px; }
    button { background: none; border: 0; color: var(--main-text-color); font-size: 18px; cursor: pointer; }
    .play { width: 48px; height: 48px; border-radius: 50%; background: #e4dcf8; color: #111; }
    @keyframes up { from { translate: 0 60px; opacity: 0; } }
</style>
