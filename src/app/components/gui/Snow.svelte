<script>
    import { onMount } from "svelte";
    import { newYear } from "../stores/newYear.js";
    let canvas, W, H, hidden = false, balls = [], drag = null, uid = 0;
    const flakes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.03 + Math.random() * 0.05, p: Math.random() * 6 }));

    onMount(() => {
        let raf, last = performance.now();
        const draw = (now) => {
            const dt = Math.min(now - last, 50) / 1000;
            last = now;
            hidden = !!document.querySelector("#viewport video");
            if (canvas && !hidden) {
                const c = canvas.getContext("2d");
                c.clearRect(0, 0, W, H);
                c.fillStyle = "#fff9";
                for (const f of flakes) {
                    f.y = (f.y + f.v * dt) % 1;
                    c.beginPath();
                    c.arc(f.x * W + Math.sin(now / 1200 + f.p) * 18, f.y * H, f.r, 0, 7);
                    c.fill();
                }
            }
            raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(raf);
    });

    const covered = (b) => balls.some((o) => o.on === b.id);
    const below = (b) => balls.find((o) => o.id === b.on);
    const height = (b) => (b ? 1 + height(below(b)) : 0);

    function roll(e) {
        if (e.button !== 0) return;
        e.preventDefault();
        const b = { id: ++uid, x: e.clientX, y: H - 18, r: 8, on: null };
        balls = [...balls, b];
        drag = { b, x: e.clientX, grow: true };
    }
    function grab(e, b) {
        if (e.button !== 0 || covered(b)) return;
        e.preventDefault();
        b.on = null;
        drag = { b, x: e.clientX, grow: false };
    }
    function move(e) {
        if (!drag) return;
        const b = drag.b;
        if (drag.grow) b.r = Math.min(44, b.r + Math.abs(e.clientX - drag.x) * 0.08);
        drag.x = b.x = e.clientX;
        b.y = drag.grow ? H - 10 - b.r : e.clientY;
        balls = balls;
    }
    function drop() {
        if (!drag) return;
        const b = drag.b;
        drag = null;
        if (b.r < 14) return void (balls = balls.filter((o) => o !== b));
        const base = balls.find((o) => o !== b && !covered(o) && height(o) < 3 && Math.abs(o.x - b.x) < o.r);
        if (base) {
            b.r = Math.min(b.r, base.r * 0.78);
            b.on = base.id;
            b.x = base.x;
            b.y = base.y - base.r - b.r * 0.75;
        } else b.y = H - 10 - b.r;
        balls = balls;
    }
    function crush(e, b) {
        e.preventDefault();
        if (!covered(b)) balls = balls.filter((o) => o !== b);
    }
    // головы готовых снеговиков: 2 кома или 3 кома
    $: heads = balls.filter((b) => !covered(b) && height(b) > 1 && b !== drag?.b).map((b) => ({ b, n: height(b), mid: below(b) }));
</script>

<svelte:window bind:innerWidth={W} bind:innerHeight={H} onmousemove={move} onmouseup={drop} />

{#if $newYear === "on" && !hidden}
    <canvas bind:this={canvas} width={W} height={H}></canvas>
    <svg width={W} height={H}>
        <path class="hit" onmousedown={roll} role="presentation" fill="#e8ecf8"
            d="M0 {H} V{H - 12} Q{W * 0.12} {H - 24} {W * 0.25} {H - 13} T{W * 0.5} {H - 14} T{W * 0.75} {H - 12} T{W} {H - 16} V{H}Z" />
        {#each balls as b (b.id)}
            <circle class="hit" cx={b.x} cy={b.y} r={b.r} fill="#f4f7ff" stroke="#b9c4e0" role="presentation"
                onmousedown={(e) => grab(e, b)} oncontextmenu={(e) => crush(e, b)} />
        {/each}
        {#each heads as { b, n, mid } (b.id)}
            <g transform="translate({b.x} {b.y}) scale({b.r / 20})">
                <circle cx="-7" cy="-4" r="2.5" fill="#222" /><circle cx="7" cy="-4" r="2.5" fill="#222" />
                <path d="M0 0 L17 4 L0 6Z" fill="#f08a24" />
                <path d="M-8 10 Q0 15 8 10" stroke="#222" stroke-width="2" fill="none" />
                {#if n === 2}
                    <path d="M-16 -12 Q0 -36 16 -12Z" fill="#d6344a" /><circle cy="-26" r="5" fill="#fff" />
                    <path d="M-17 15 Q0 26 17 15 M8 20 L12 36" stroke="#d6344a" stroke-width="6" fill="none" />
                {:else}
                    <path d="M-20 -15 H20 M-12 -16 V-36 H12 V-16Z" stroke="#1b1b24" stroke-width="5" fill="#1b1b24" />
                    <path d="M-17 15 Q0 26 17 15 M-8 20 L-13 38" stroke="#3d8bfd" stroke-width="6" fill="none" />
                {/if}
            </g>
            {#if n === 3}
                <g stroke="#7a5230" stroke-width="4" stroke-linecap="round" fill="none">
                    <path d="M{mid.x - mid.r} {mid.y} l-32 -18 m12 7 l-2 -13" />
                    <path d="M{mid.x + mid.r} {mid.y} l32 -18 m-12 7 l2 -13" />
                </g>
                {#each [-10, 4, 18] as dy}<circle cx={mid.x} cy={mid.y + (dy * mid.r) / 30} r="3" fill="#222" />{/each}
            {/if}
        {/each}
    </svg>
{/if}

<style>
    canvas, svg { position: fixed; inset: 0; pointer-events: none; z-index: 40; }
    .hit { pointer-events: auto; cursor: grab; }
</style>
