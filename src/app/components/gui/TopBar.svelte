<script>
    import { onMount } from "svelte";
    import "../stores/barColors.js";
    let box = null;
    onMount(() => {
        const seen = new WeakMap(), root = document.documentElement;
        let raf, current;
        const scroll = (e) => {
            const t = e.target === document ? document.scrollingElement : e.target;
            if (!(t === root || t.closest?.("#viewport"))) return;
            const y = t.scrollTop, before = seen.get(t) ?? 0;
            if (Math.abs(y - before) < 6) return;
            root.classList.toggle("bar-min", y > before && y > 40);
            seen.set(t, y);
        };
        const frame = () => {
            const view = document.getElementById("viewport");
            const tabs = view?.querySelector(".releases-type, .feed nav");
            if (tabs !== current) { current = tabs; root.classList.remove("bar-min"); }
            if (view && !view.querySelector("video") && (tabs || root.classList.contains("nav-island"))) {
                const r = view.getBoundingClientRect();
                const bottom = tabs ? tabs.getBoundingClientRect().bottom + 14 : r.top + 64;
                box = { left: r.left, top: r.top, width: view.clientWidth, height: Math.max(64, Math.min(bottom - r.top, 150)) };
            } else box = null;
            raf = requestAnimationFrame(frame);
        };
        document.addEventListener("scroll", scroll, true);
        frame();
        return () => { cancelAnimationFrame(raf); document.removeEventListener("scroll", scroll, true); };
    });
</script>

{#if box}
    <div class="topbar" style="left:{box.left}px; top:{box.top}px; width:{box.width}px; height:{box.height}px"></div>
{/if}
