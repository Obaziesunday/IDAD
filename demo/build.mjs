// Builds a self-contained preview of Ask Dad (demo/dist/index.html)
// for sharing as a link. Logins and saving to Supabase are switched off in it.
// Run from the project folder:  node demo/build.mjs
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as L from "lucide-react";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFile(root + p, "utf8");

const messages = {};
for (const c of ["en", "pg", "yo", "ig", "ha", "fr"]) messages[c] = JSON.parse(await read(`src/messages/${c}.json`));

const iconNames = ["Car","Sofa","WashingMachine","Smartphone","Wrench","Plug","Leaf","Hammer","Home","Search","PhoneCall","User","Globe","Check","ChevronRight","HeartHandshake","ArrowLeft","Clock","CheckCircle2","AlertTriangle","Building2","Flame","Gauge","Pencil","PartyPopper","LayoutGrid","Languages","Award","Info","UserCircle2"];
const icons = {};
for (const n of iconNames) icons[n] = renderToStaticMarkup(createElement(L[n], { size: "1em", "aria-hidden": true }));

const app = await read("demo/app.js");
await mkdir(root + "demo/dist", { recursive: true });
execSync(`npx tailwindcss -c demo/tailwind.config.cjs -i src/app/globals.css -o demo/dist/app.css --minify`, { cwd: root, stdio: "inherit" });
const css = await read("demo/dist/app.css");

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ask Dad preview</title>
<meta name="claude:search" content="A clickable phone-style preview of Ask Dad, a fix-it help app. People pick one of eight big category tiles, search jobs like a flat tyre or a boiler error, set up their home in three steps and switch between six languages. Warm orange and white, big buttons and a bottom menu like a mobile app.">
<style>${css}</style></head>
<body><div id="app"></div>
<script>const DATA=${JSON.stringify({ messages, icons })};</script>
<script>${app}</script></body></html>`;
await writeFile(root + "demo/dist/index.html", html);
console.log("made demo/dist/index.html", Math.round(html.length / 1024) + " KB");
