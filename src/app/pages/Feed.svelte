<script>
    import PostActions from "../components/elements/PostActions.svelte";
    import { onMount } from "svelte";
    const tabs = ["Моя лента", "Свежее", "☆"];
    let tab = 0, page = 0, items = [], channels = [], state = "load", run = 0;

    const subscriptions = (p) => anixApi.client.call({ path: `/channel/subscription/all/${p}` });

    async function load(next = 0) {
        const id = ++run, t = tab;
        state = "load";
        try {
            const res = await (t === 0 ? anixApi.client.call({ path: `/feed/my/all/${next}`, method: "POST", json: {} }).catch(() => anixApi.feed.my(next)) : t === 1 ? anixApi.feed.latest(next) : subscriptions(next));
            if (id !== run) return;
            const list = res?.content ?? [];
            items = next ? [...items, ...list] : list;
            page = next;
            state = list.length ? "more" : "end";
        } catch (e) {
            if (id === run) state = "error";
        }
    }
    function pick(i) { tab = i; items = []; load(); }
    onMount(() => {
        load();
        subscriptions(0).then((r) => (channels = r?.content ?? [])).catch(() => {});
    });

    const blocks = (a) => {
        try { return (typeof a.payload === "string" ? JSON.parse(a.payload) : a.payload)?.blocks ?? []; }
        catch { return []; }
    };
    // только чистый текст, HTML из записей не вставляется
    const text = (a) => blocks(a).map((b) => new DOMParser().parseFromString(b.data?.text ?? "", "text/html").body.textContent).filter(Boolean).join("\n\n");
    const image = (a) => blocks(a).flatMap((b) => b.data?.items ?? []).find((m) => m.url)?.url;
    const date = (s) => new Date(s * 1000).toLocaleString("ru", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
</script>

<div class="feed">
    <nav style="--i:{tab}">
        <i></i>
        {#each tabs as name, i}
            <button class:on={tab === i} onclick={() => pick(i)}>{name}</button>
        {/each}
    </nav>

    {#if tab === 0 && channels.length}
        <div class="row">
            {#each channels as c}
                <figure><img src={c.avatar} alt="" /><figcaption>{c.title}</figcaption></figure>
            {/each}
        </div>
    {/if}

    {#if tab === 2}<h2>Подписки</h2>{/if}
    {#each items as a}
        {#if tab === 2}
            <header><img src={a.avatar} alt="" /><div><b>{a.title}</b><small>Подписчиков: {a.subscriber_count ?? 0}</small></div></header>
        {:else}
            <article>
                <header><img src={a.channel?.avatar} alt="" /><div><b>{a.channel?.title}</b><small>{date(a.creation_date)}</small></div></header>
                <details><summary>{text(a).slice(0, 280)}{text(a).length > 280 ? "… Показать ещё" : ""}</summary><p>{text(a).slice(280)}</p></details>
                {#if image(a)}<img class="media" src={image(a)} alt="" loading="lazy" decoding="async" />{/if}
                <PostActions post={a} />
            </article>
        {/if}
    {/each}

    {#if state === "load"}<p>Загрузка…</p>
    {:else if state === "error"}<button onclick={() => load(page)}>Не удалось загрузить. Повторить</button>
    {:else if state === "more"}<button onclick={() => load(page + 1)}>Загрузить ещё</button>
    {:else if !items.length}<p>Здесь пока пусто</p>{/if}
</div>

<style>
    .feed { max-width: 720px; margin: 0 auto; padding: 0 16px 32px; display: flex; flex-direction: column; gap: 16px; }
    nav { position: sticky; top: 10px; z-index: 5; align-self: center; display: grid; grid-template-columns: repeat(3, 120px);
        padding: 4px; border-radius: 30px; background: var(--alt-background-color); }
    nav i { position: absolute; top: 4px; bottom: 4px; left: 4px; width: 120px; border-radius: 26px;
        background: var(--alt-gray-background-color); translate: calc(var(--i) * 100%) 0; transition: translate .4s cubic-bezier(.3,1.4,.5,1); }
    button { position: relative; background: none; border: 0; padding: 10px; cursor: pointer; color: var(--secondary-text-color); }
    button.on { color: var(--main-text-color); font-weight: bold; }
    .row { display: flex; gap: 16px; overflow-x: auto; }
    figure { margin: 0; width: 84px; flex: none; text-align: center; font-size: 12px; white-space: nowrap; overflow: hidden; }
    figure img { width: 72px; height: 72px; border-radius: 50%; }
    article { border: 1px solid var(--select-button-color); border-radius: 28px; padding: 18px; white-space: pre-line; }
    header { display: flex; gap: 12px; align-items: center; }
    header img { width: 44px; height: 44px; border-radius: 50%; }
    header div { display: flex; flex-direction: column; }
    small { color: var(--third-text-color); }
    summary { list-style: none; margin-top: 12px; cursor: pointer; }
    .media { width: 100%; border-radius: 16px; }
</style>
