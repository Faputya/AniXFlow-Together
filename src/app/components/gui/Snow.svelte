<script>
    import { onMount } from "svelte";
    import { newYear } from "../stores/newYear.js";
    let canvas, W, H, hidden = false, balls = [], drag = null, uid = 0;
    const N = 48, MAX = 9;
    let snow = Array.from({ length: N }, () => 5 + Math.random() * 4);
    let box = null, sparks = [], cap = "";
    const flakes = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.03 + Math.random() * 0.05, p: Math.random() * 6 }));
    const span = () => ({ x0: box.left + 24, w: box.width - 48 });
    const column = (x) => Math.floor(((x - span().x0) / span().w) * N);
    const covered = (b) => balls.some((o) => o.on === b.id);
    const below = (b) => balls.find((o) => o.id === b.on);
    const height = (b) => (b ? 1 + height(below(b)) : 0);

    // положение кома считается от островка, поэтому при изменении окна он не «летает»
    function place(b) {
        if (b === drag?.b) return;
        const base = below(b);
        if (base) {
            place(base);
            b.x = base.x;
            b.y = base.y - base.r - b.r * 0.75;
        } else {
            b.x = span().x0 + b.u * span().w;
            b.y = box.top + 2 - b.r;
        }
    }

    onMount(() => {
        let raf, last = performance.now();
        const draw = (now) => {
            const dt = Math.min(now - last, 50) / 1000;
            last = now;
            hidden = !!document.querySelector("#viewport video");
            box = document.querySelector("#viewport .releases-type, #viewport .feed nav")?.getBoundingClientRect() ?? null;
            if (canvas && !hidden) {
                const c = canvas.getContext("2d");
                c.clearRect(0, 0, W, H);
                c.fillStyle = "#fff9";
                for (const f of flakes) {
                    const before = f.y * H;
                    f.y = (f.y + f.v * dt) % 1;
                    const x = f.x * W + Math.sin(now / 1200 + f.p) * 18;
                    const i = box ? column(x) : -1;
                    if (i >= 0 && i < N && before < box.top && f.y * H >= box.top) {
                        snow[i] = Math.min(MAX, snow[i] + 1.5); // снежинка легла на островок
                        f.y = 0;
                    }
                    c.beginPath();
                    c.arc(x, f.y * H, f.r, 0, 7);
                    c.fill();
                }
            }
            snow = snow.map((h) => Math.min(MAX, h + dt * 0.15));
            sparks = sparks.filter((p) => (p.life -= dt) > 0);
            for (const p of sparks) {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 240 * dt;
            }
            if (box) {
                const { x0, w } = span(), y = box.top + 3;
                const pts = snow.map((h, i) => `${x0 + ((i + 0.5) / N) * w} ${y - h - (h > 1 ? 1 : 0)}`);
                cap = `M${x0 - 6} ${y} L${pts.join(" L")} L${x0 + w + 6} ${y}Z`;
                balls.forEach(place);
                balls = balls;
            }
            raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(raf);
    });

    function roll(e) {
        if (e.button !== 0) return;
        e.preventDefault();
        const b = { id: ++uid, x: e.clientX, y: box.top - 4, r: 4, u: 0, on: null };
        drag = { b, x: e.clientX, grow: true };
        balls = [...balls, b];
    }
    function grab(e, b) {
        if (e.button !== 0 || covered(b)) return;
        e.preventDefault();
        b.on = null;
        drag = { b, x: e.clientX, grow: false };
    }
    function move(e) {
        if (!drag || !box) return;
        const b = drag.b;
        if (drag.grow) {
            const from = column(Math.min(drag.x, e.clientX)), to = column(Math.max(drag.x, e.clientX));
            for (let i = Math.max(0, from); i <= Math.min(N - 1, to) && b.r < 16; i++) {
                if (snow[i] < 1) continue;
                b.r = Math.min(16, Math.sqrt(b.r * b.r + snow[i] * 2.2));
                snow[i] = 0;
                for (let k = 0; k < 3; k++) sparks.push({ x: e.clientX, y: box.top - 6, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 90, life: 0.6 });
            }
        }
        drag.x = b.x = e.clientX;
        b.y = drag.grow ? box.top + 2 - b.r : e.clientY;
    }
    function drop() {
        if (!drag || !box) return;
        const b = drag.b;
        drag = null;
        if (b.r < 8) return void (balls = balls.filter((o) => o !== b));
        const base = balls.find((o) => o !== b && !covered(o) && height(o) < 2 && Math.abs(o.x - b.x) < o.r);
        if (base) {
            b.r = Math.min(b.r, base.r * 0.8);
            b.on = base.id;
        } else b.u = Math.max(0, Math.min(1, (b.x - span().x0) / span().w));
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
    <svg width={W} height={H} style:display={box && box.top > 70 ? null : "none"}>
        {#if box}
            <path d={cap} fill="#eef2ff" />
            <rect class="hit" x={box.left + 18} y={box.top - 15} width={Math.max(0, box.width - 36)} height="17" fill="transparent" role="presentation" onmousedown={roll} />
        {/if}
        {#each sparks as p}<circle cx={p.x} cy={p.y} r={p.life * 4} fill="#fff" />{/each}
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
