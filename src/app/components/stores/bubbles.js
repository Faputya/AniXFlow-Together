// «жвачка»: своя капля у бокового/нижнего меню и у верхних вкладок
function bubble(host) {
    const pill = document.createElement("i");
    pill.className = "gum";
    host.prepend(pill);
    let last = null;
    return () => {
        const skip = host.closest(".island") ? ":not(.avatar-slot *, .search-slot *)" : ":not(.avatar-slot *)";
        const el = !host.closest("[data-flying]") && host.querySelector(".selected" + skip);
        pill.style.opacity = el ? 1 : 0;
        if (!el) return void (last = null);
        // offsetTop не зависит от анимаций подъёма; -4 = высота «приподнятой» вкладки
        Object.assign(pill.style, { left: el.offsetLeft + 3 + "px", top: el.offsetTop - 1 + "px",
            width: el.offsetWidth - 6 + "px", height: el.offsetHeight - 6 + "px" });
        if (last && last !== el && last.isConnected) {
            const ghost = pill.cloneNode();
            Object.assign(ghost.style, { left: last.offsetLeft + 3 + "px", top: last.offsetTop - 1 + "px",
                width: last.offsetWidth - 6 + "px", height: last.offsetHeight - 6 + "px" });
            host.append(ghost);
            ghost.animate([{ scale: 1, opacity: 1 }, { scale: 0.25, opacity: 0, translate: "0 8px" }], 320).onfinish = () => ghost.remove();
            pill.animate([{ scale: 0.25, opacity: 0 }, { scale: 1.14, opacity: 1, offset: 0.6 }, { scale: 0.96, offset: 0.8 }, { scale: 1 }], 460);
            last.animate([{ translate: "0 -4px" }, { translate: "0 5px", offset: 0.45 }, { translate: "0 0" }], 400);
            el.animate([{ translate: "0 0" }, { translate: "0 3px", offset: 0.2 }, { translate: "0 -10px", offset: 0.6 }, { translate: "0 -4px" }], 460);
        }
        last = el;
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
