<script>
    import { startBubbles } from "../stores/bubbles.js";
    import ContinueWatch from "./ContinueWatch.svelte";
    import { tick, onMount } from "svelte";
    import { navLayout, toggleNav } from "../stores/navLayout.js";
    import Feed from "../../pages/Feed.svelte";
    import FeedIcon from "../../icons/feed.svg";
    import { Pages } from "../../pages.js";
    import { localStorageWritable } from "@babichjacob/svelte-localstorage";
    import LeftMenuButton from "../left-menu/Button.svelte";
    import LeftMenuAvatar from "../left-menu/Avatar.svelte";
    import Home from "../../pages/Home.svelte";
    import Release from "../../pages/Release.svelte";
    import Profile from "../../pages/Profile.svelte";
    import Login from "../../pages/Login.svelte";
    import Player from "../../pages/Player.svelte";
    import Bookmarks from "../../pages/Bookmarks.svelte";
    import { pageHistory } from "../stores/pageHistory.js";
    import Discover from "../../pages/Discover.svelte";
    import Search from "../../pages/Search.svelte";
    import HomeIcon from "../../icons/home.svg";
    import BookmarkIcon from "../../icons/bookmark.svg";
    import FriendsIcon from "../../icons/friends.svg";
    import DiscoverIcon from "../../icons/discover.svg";
    import SearchIcon from "../../icons/search.svg";
    import NotificationIcon from "../../icons/notification.svg";
    import SettingsIcon from "../../icons/settings.svg";
    import Settings from "../../pages/Settings.svelte";
    import Friends from "../../pages/Friends.svelte";
    import NotAvailable from "../../pages/NotAvailable.svelte";
    import CollectionIcon from "../../icons/collection.svg";
    import CollectionList from "../../pages/CollectionList.svelte";
    import Collection from "../../pages/Collection.svelte";
    import Notifications from "../../pages/Notifications.svelte";
    import NotificationAvailable from "../../icons/notificationAvailable.svg";
    import { notificationCount } from "../stores/notificationCount";
    import Offline from "../../pages/Offline.svelte";
    import OfflineRelease from "../../pages/OfflineRelease.svelte";
    import DownloadIcon from "../../icons/download.svg";
    import WatchTogetherIcon from "../../icons/watchTogether.svg";
    import WatchTogetherModal from "../modal/WatchTogetherModal.svelte";

    export const views = [
        Home,
        Bookmarks,
        Friends,
        CollectionList,
        Discover,
        Search,
        NotAvailable,
        Settings,
        Release,
        Profile,
        Login,
        Player,
        Collection,
        Offline,
        OfflineRelease,
        Feed
    ];

    export let viewportComponent = null;
    export let argsComponent = null;

    export let viewInfoOld = {
        viewportComponent: null,
        args: null,
    };

    let utoken;
    let island = false, root;

    async function relayout(value) {
        const next = value === "island";
        document.documentElement.classList.toggle("nav-island", next);
        if (!root || next === island) return void (island = next);
        const buttons = () => [...root.querySelectorAll("button")];
        const from = buttons().map((b) => b.getBoundingClientRect());
        root.dataset.flying = "1";
        island = next;
        await tick();
        const flights = buttons().map((b, i) => {
            const z = b.getBoundingClientRect();
            const dx = (from[i]?.left ?? z.left) - z.left, dy = (from[i]?.top ?? z.top) - z.top;
            const a = from[i] ?? z;
            const top = next ? z.top < innerHeight / 2 : a.top < innerHeight / 2;
            // угол маршрута прижат к левому краю и к верху или низу окна
            const kx = Math.min(a.left, z.left) - z.left;
            const ky = (top ? Math.min(a.top, z.top) : Math.max(a.top, z.top)) - z.top;
            const frames = Array.from({ length: 21 }, (_, k) => {
                const t = k / 20, u = 1 - t, c = 3 * u * t;
                return { translate: `${u * u * u * dx + c * kx}px ${u * u * u * dy + c * ky}px` };
            });
            return b.animate(frames, { duration: 620, delay: i * 35, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" }).finished;
        });
        Promise.allSettled(flights).then(() => delete root.dataset.flying);
    }
    onMount(() => navLayout.subscribe(relayout));
    onMount(startBubbles);

    function hotkey(e) {
        if (e.code !== "Tab" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.target.closest?.("input, textarea, [contenteditable]") || viewportComponent === Player) return;
        e.preventDefault();
        if (!e.repeat) toggleNav();
    }


    $: nCount = $notificationCount;

    const user_token = localStorageWritable("user_token", null);
    user_token.subscribe((value) => (utoken = JSON.parse(value)));

    window.updateViewportComponent = (page, args, history = false) => {
        setViewportScrollEvent(null);
        viewInfoOld.viewportComponent = viewportComponent;
        viewInfoOld.args = argsComponent;
        if (
            viewInfoOld.viewportComponent == views[page] &&
            (JSON.stringify(viewInfoOld.args) === JSON.stringify(args) ||
                viewInfoOld.args == args)
        )
            return;

        argsComponent = args ?? null;
        viewportComponent = typeof(page) == "number" ? views[page] : page;

        if (island) {
            const order = [0, 4, 1, 15, 2, 3, 13, 5].map((i) => views[i]);
            const dir = order.indexOf(viewportComponent) < order.indexOf(viewInfoOld.viewportComponent) ? -1 : 1;
            tick().then(() => document.getElementById("viewport")?.animate(
                [{ translate: `${dir * 80}px 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
                { duration: 280, easing: "ease-out" }));
        }

        if (viewportComponent != Player && viewportComponent != Release) {
            discordRPC.setActivity({
                type: 3,
                state: "Ожидание...",
                largeImageKey: "anidesk-transparent",
                largeImageText: "AniPeak",
                instance: true,
                
            });
        }

	if (!history && viewInfoOld.viewportComponent !== Player) {
		pageHistory.update(h => {
			if (h[0]?.page !== viewInfoOld.viewportComponent || JSON.stringify(h[0].args) !== JSON.stringify(viewInfoOld.args)) {
				h.unshift({ page: viewInfoOld.viewportComponent, args: viewInfoOld.args });
			}
			return h;
		});
	}
    };

    let myProfile;
    $: if (utoken && utoken.id) {
        myProfile = anixApi.profile.info(utoken.id);
    } else {
        myProfile = Promise.resolve(null);
    }
</script>

{#snippet defaultAvatar(callback)}
    <LeftMenuAvatar
        onClickCallback={callback}
        avatar="./assets/icons/defaultAvatar.svg"
    />
{/snippet}

<svelte:window onkeydown={hotkey} />

{#if viewportComponent === views[0]}
    <ContinueWatch onPlay={(data) => updateViewportComponent(Player, data)} />
{/if}

<div
    bind:this={root}
    class:island
    class="left-menu menu-hidden unselectable"
    class:hide={viewportComponent == views[Pages.PLAYER]}
>
    <div class="top-menu-content">
        <div class="avatar-slot">
        {#if !utoken}
            {@render defaultAvatar(() => updateViewportComponent(Pages.LOGIN))}
        {:else}
            {#await myProfile}
                {@render defaultAvatar(null)}
            {:then p}
                <LeftMenuAvatar
                    onClickCallback={() =>
                        updateViewportComponent(Pages.PROFILE, utoken.id)}
                    avatar={p.profile.avatar}
                />
            {/await}
        {/if}
        </div>

        <LeftMenuButton
            icon={HomeIcon}
            selected={viewportComponent == views[0]}
            viewportComponentIndex={0}
            argsComponent = {{
                typeReleases: 0
            }}
        />
        <LeftMenuButton
            icon={BookmarkIcon}
            selected={viewportComponent == views[1]}
            viewportComponentIndex={1}
            argsComponent = {{
                typeBookmark: 0,
                sort: 1
            }}
        />
        <LeftMenuButton
            icon={FeedIcon}
            selected={viewportComponent == views[15]}
            viewportComponentIndex={15}
        />
        <LeftMenuButton
            icon={FriendsIcon}
            selected={viewportComponent == views[2]}
            viewportComponentIndex={2}
        />
        <LeftMenuButton
            icon={CollectionIcon}
            selected={viewportComponent == views[3]}
            viewportComponentIndex={3}
        />
        <LeftMenuButton
            icon={DiscoverIcon}
            selected={viewportComponent == views[4]}
            viewportComponentIndex={4}
        />
        <div class="search-slot">
        <LeftMenuButton
            icon={SearchIcon}
            selected={viewportComponent == views[5]}
            viewportComponentIndex={5}
            argsComponent={{
                query: null
            }}
        />
        </div>
        <LeftMenuButton
            icon={DownloadIcon}
            selected={viewportComponent == views[Pages.OFFLINE] || viewportComponent == views[Pages.OFFLINE_RELEASE]}
            viewportComponentIndex={Pages.OFFLINE}
        />
        <LeftMenuButton
            icon={WatchTogetherIcon}
            modalComponent={WatchTogetherModal}
            type="modal"
        />
    </div>
    <div class="bottom-menu-content">
        <LeftMenuButton
            icon={nCount > 0 ? NotificationAvailable : NotificationIcon}
            modalComponent={Notifications}
            type="modal"
        />
        <LeftMenuButton
            icon={SettingsIcon}
            selected={viewportComponent == views[7]}
            viewportComponentIndex={7}
        />
    </div>
</div>

<style>
    .left-menu { position: relative; }
    .top-menu-content { position: relative; }
    .top-menu-content :global(.left-menu-button) { position: relative; z-index: 1; }
    .top-menu-content :global(.left-menu-button.selected) { background: transparent; }
    .left-menu {
        display: flex;
        flex-direction: column;
        height: 100%;
        background-color: var(--alt-background-color);
        align-items: center;
        overflow: hidden;
        z-index: 10;
    }

    .top-menu-content {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-top: 20px;
    }

    .bottom-menu-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-top: auto;
        width: 100%;
        margin-bottom: 20px;
    }

    .menu-hidden {
        width: 75px;
        min-width: 75px;
    }
    .left-menu { overflow: visible; }
    .avatar-slot, .search-slot { width: 100%; display: flex; justify-content: center; }
    .left-menu :global(svg) { pointer-events: none; }
    .left-menu :global(.selected path:first-child) { fill: var(--color); fill-opacity: .9; }
    .left-menu.island { position: fixed; left: 0; right: 78px; margin: 0 auto; bottom: 18px; z-index: 50; width: max-content;
        min-width: 0; height: 64px; flex-direction: row; background: none; }
    .island .top-menu-content { flex-direction: row; width: auto; margin: 0; padding: 4px 8px; border-radius: 32px;
        background: var(--alt-background-color); box-shadow: 0 8px 24px #0008; }
    .island :global(.left-menu-button) { width: 56px; height: 56px; border-radius: 28px; }
    .island .search-slot { position: absolute; left: calc(100% + 14px); top: 0; width: 64px; height: 64px;
        align-items: center; border-radius: 50%; background: var(--alt-background-color); }
    .island .avatar-slot { position: fixed; top: 36px; right: 16px; width: 48px; }
    .island .bottom-menu-content { position: fixed; top: 36px; right: 72px; width: auto; margin: 0; flex-direction: row; }
    .island .bottom-menu-content :global(.left-menu-button), .island .avatar-slot :global(.left-menu-button) { width: 48px; height: 48px; }
</style>
