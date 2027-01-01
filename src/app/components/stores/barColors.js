import { writable } from "svelte/store";
export const barColors = writable(JSON.parse(localStorage.getItem("barColors") || '["#8b5cf6","#ec4899"]'));
barColors.subscribe(([a, b]) => {
    localStorage.setItem("barColors", JSON.stringify([a, b]));
    document.documentElement.style.setProperty("--bar-a", a);
    document.documentElement.style.setProperty("--bar-b", b);
});
