import { writable } from "svelte/store";
export const newYear = writable(localStorage.getItem("newYear") || "on");
newYear.subscribe((v) => {
    localStorage.setItem("newYear", v);
    document.documentElement.classList.toggle("new-year", v === "on");
});
