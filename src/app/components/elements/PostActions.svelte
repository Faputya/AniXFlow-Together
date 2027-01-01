<script>
    export let post;
    let open = false, list = [], text = "", note = "", busy = false;
    const api = (path, options = {}) => anixApi.client.call({ path, ...options });
    const score = (v) => (v === 2 ? 1 : v === 1 ? -1 : 0);

    async function vote(item, v, base) {
        try {
            const res = await api(`${base}/${item.id}/${v}`);
            if (res?.code) throw new Error(res.code);
            const old = item.vote || 0, next = old === v ? 0 : v;
            item.vote_count = (item.vote_count ?? 0) + score(next) - score(old);
            item.vote = next;
            post = post;
            list = list;
        } catch { note = "Не получилось. Проверьте вход в аккаунт."; }
    }
    async function load() {
        try { list = (await api(`/article/comment/all/${post.id}/0`, { queryParams: { sort: 1 } })).content ?? []; note = ""; }
        catch { note = "Комментарии не загрузились."; }
    }
    function toggle() { open = !open; if (open) load(); }
    async function send() {
        if (!text.trim() || busy) return;
        busy = true;
        try {
            const res = await api(`/article/comment/add/${post.id}`, { method: "POST",
                json: { message: text.trim(), parentCommentId: null, replyToProfileId: null, spoiler: false } });
            if (res?.code) throw new Error(res.code);
            text = "";
            await load();
        } catch { note = "Комментарий не отправлен."; }
        busy = false;
    }
</script>

{#snippet votes(item, base)}
    <span class="votes">
        <button class:on={item.vote === 2} aria-label="Нравится" onclick={() => vote(item, 2, base)}>︿</button>
        <b>{item.vote_count ?? 0}</b>
        <button class:on={item.vote === 1} aria-label="Не нравится" onclick={() => vote(item, 1, base)}>﹀</button>
    </span>
{/snippet}

<footer>
    {@render votes(post, "/article/vote")}
    <button onclick={toggle}>Комментарии {post.comment_count ?? 0}</button>
</footer>
{#if note}<small>{note}</small>{/if}
{#if open}
    {#each list as c (c.id)}
        <div class="comment">
            <img src={c.profile?.avatar} alt="" loading="lazy" />
            <div><b>{c.profile?.login}</b><p>{c.message}</p>{@render votes(c, "/article/comment/vote")}</div>
        </div>
    {/each}
    <div class="send">
        <input bind:value={text} placeholder="Написать комментарий" onkeydown={(e) => e.key === "Enter" && send()} />
        <button disabled={busy} onclick={send}>Отправить</button>
    </div>
{/if}

<style>
    footer, .send, .votes, .comment { display: flex; align-items: center; gap: 10px; }
    footer { justify-content: space-between; margin-top: 12px; }
    button { border: 0; border-radius: 14px; padding: 6px 12px; background: rgb(128 128 140 / .15); color: var(--main-text-color); cursor: pointer; }
    button.on { background: rgb(150 130 215 / .5); }
    .comment { align-items: flex-start; margin-top: 12px; }
    img { width: 34px; height: 34px; border-radius: 50%; }
    p { margin: 4px 0 6px; }
    input { flex: 1; border: 0; border-radius: 14px; padding: 10px 14px; background: rgb(128 128 140 / .15); color: var(--main-text-color); }
    .send { margin-top: 12px; }
</style>
