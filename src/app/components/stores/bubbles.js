// «жвачка»: своя капля у бокового/нижнего меню и у верхних вкладок
function bubble(host) {
    const pill = document.createElement("i");
    pill.className = "gum";
    host.prepend(pill);
    let last = null;
    const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"]));
    return () => {
        const skip = host.closest(".island") ? ":not(.avatar-slot *, .search-slot *)" : ":not(.avatar-slot *)";
        const el = !host.closest("[data-flying]") && host.querySelector(".selected" + skip);
        pill.style.opacity = el ? 1 : 0;
        if (!el) return void (last = null);
        const h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
        const to = { left: r.left - h.left + 3, top: r.top - h.top + 3, width: r.width - 6, height: r.height - 6 };
        if (last && Object.keys(to).every((k) => Math.abs(to[k] - last[k]) < 1)) return;
        Object.assign(pill.style, px(to));
        if (last) {
            const left = Math.min(last.left, to.left), top = Math.min(last.top, to.top);
            const mid = { left, top,
                width: Math.max(last.left + last.width, to.left + to.width) - left,
                height: Math.max(last.top + last.height, to.top + to.height) - top };
            pill.animate([px(last), { ...px(mid), offset: 0.45 }, px(to)], { duration: 420, easing: "ease-in-out" });
        }
        last = to;
    };
}

export function startBubbles() {
    const hosts = new WeakMap();
    let queued = false;
    const scan = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            document.querySelectorAll("#viewport .releases-type, .left-menu .top-menu-content").forEach((h) => {
                if (!hosts.has(h)) hosts.set(h, bubble(h));
                hosts.get(h)();
            });
        });
    };
    const obs = new MutationObserver(scan);
    obs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "data-flying"] });
    addEventListener("resize", scan);
    scan();
    return () => { obs.disconnect(); removeEventListener("resize", scan); };
}
