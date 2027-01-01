<script>
    import { onMount } from "svelte";
    import "../stores/barColors.js";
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
            raf = requestAnimationFrame(frame);
        };
        document.addEventListener("scroll", scroll, true);
        frame();
        return () => { cancelAnimationFrame(raf); document.removeEventListener("scroll", scroll, true); };
    });
</script>

