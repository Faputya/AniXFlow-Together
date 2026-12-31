import { writable } from "svelte/store";
export const navLayout = writable(localStorage.getItem("navLayout") || "side");
navLayout.subscribe((v) => localStorage.setItem("navLayout", v));
export const toggleNav = () => navLayout.update((v) => (v === "side" ? "island" : "side"));
