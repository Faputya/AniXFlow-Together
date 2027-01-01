<script>
    import { cubicOut, backOut } from "svelte/easing";
    let taps = 0, egg = false, timer;
    function tap() {
        if (egg || ++taps < 10) return;
        taps = 0; egg = true;
        clearTimeout(timer);
        timer = setTimeout(() => (egg = false), 5000);
    }
    // сжатие + закрутка + размытие
    const twist = (_, { out = false }) => ({
        duration: out ? 220 : 420,
        delay: out ? 0 : 160,
        easing: out ? cubicOut : backOut,
        css: (t, u) => `opacity:${Math.min(1, t)}; filter:blur(${Math.max(0, u) * 8}px);
            transform:perspective(600px) rotateX(${u * (out ? -90 : 90)}deg) scale(${1 - u * 0.7}, ${1 - u * 0.2}) skewX(${u * 25}deg);`,
    });
</script>

<div class="about">
    <img src="./assets/icons/anixflow-transparent.png" width="200" alt="" />
    <button class="name" onclick={tap}>
        {#key egg}
            <span in:twist out:twist={{ out: true }}>{egg ? "форк от MjKey" : "AniPeak"}</span>
        {/key}
    </button>
    <div class="versions">
        <span>Версия {window.versions.anidesk}</span>
        <span>NodeJS {window.versions.node} · Electron {window.versions.electron} · Chrome {window.versions.chrome}</span>
    </div>
</div>

<style>
    .about { display: flex; flex-direction: column; align-items: center; margin-top: 40px; }
    .name { display: grid; background: none; border: 0; cursor: pointer; user-select: none;
        font-size: 32px; font-weight: bold; color: var(--main-text-color); }
    .name span { grid-area: 1 / 1; display: block; }
    .versions { display: flex; flex-direction: column; align-items: center; gap: 4px; margin-top: 24px; color: var(--third-text-color); }
</style>
