// Smoke test for the Web export: serve release/web, open it in Chromium and
// check that the engine boots, draws a non-black frame and logs no errors.
// Usage: node tools/web_smoke/smoke.mjs [build-dir] [screenshot.png]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { chromium } from "playwright";

const root = resolve(process.argv[2] ?? "release/web");
const screenshotPath = process.argv[3] ?? join(root, "..", "web-smoke.png");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm", ".pck": "application/octet-stream", ".png": "image/png" };
// Served under a sub-path, as on GitHub Pages.
const BASE = "/EchoVillage/";

const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  if (!path.startsWith(BASE)) { response.writeHead(404).end(); return; }
  const file = resolve(root, "." + sep + (path.slice(BASE.length) + (path.endsWith("/") ? "index.html" : "")));
  if (!file.startsWith(root + sep)) { response.writeHead(403).end(); return; }
  try {
    await stat(file);
    response.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const home = `http://127.0.0.1:${server.address().port}${BASE}`;

const url = home+"classic/";
const browser = await chromium.launch({ channel: process.env.ECHO_BROWSER_CHANNEL || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const failures = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => failures.push(`page: ${error.message}`));
  page.on("requestfailed", (request) => failures.push(`request: ${request.url()} ${request.failure()?.errorText}`));
  await page.goto(url);
  await page.waitForSelector("#canvas", { timeout: 30_000 });
  // The loading overlay is removed (or hidden) once the engine runs its main loop.
  await page.waitForFunction(() => {
    const status = document.getElementById("status");
    return !status || getComputedStyle(status).display === "none" || getComputedStyle(status).visibility === "hidden";
  }, null, { timeout: 120_000 });
  await page.waitForTimeout(4_000);
  const shot = await page.locator("#canvas").screenshot({ path: screenshotPath });
  const stats = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    let bright = 0;
    const colours = new Set();
    for (let i = 0; i < data.length; i += 4 * 97) {
      if (data[i] + data[i + 1] + data[i + 2] > 60) bright += 1;
      colours.add((data[i] >> 4) * 256 + (data[i + 1] >> 4) * 16 + (data[i + 2] >> 4));
    }
    return { samples: Math.floor(data.length / (4 * 97)), bright, colours: colours.size, width: image.width, height: image.height };
  }, shot.toString("base64"));
  console.log(`canvas ${stats.width}x${stats.height}: ${stats.bright}/${stats.samples} non-dark samples, ${stats.colours} colours`);
  if (stats.bright < stats.samples * 0.2 || stats.colours < 16) failures.push("canvas looks blank");

  // The custom shell (web/shell.html) must keep its language, title and link-preview tags.
  const shell = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    ogImage: document.querySelector('meta[property="og:image"]')?.content ?? "",
    description: document.querySelector('meta[name="description"]')?.content ?? "",
  }));
  console.log(`shell: lang=${shell.lang} title=${shell.title}`);
  if (shell.lang !== "zh-Hant-TW") failures.push(`shell: unexpected lang "${shell.lang}"`);
  if (!shell.title.includes("Echo Village") || shell.title === "Echo Village") failures.push(`shell: title lost its description "${shell.title}"`);
  if (!shell.description) failures.push("shell: missing meta description");
  const ogFile = shell.ogImage.split("/").pop();
  try { await stat(join(root, ogFile)); } catch { failures.push(`shell: og:image file ${ogFile} is not in the build`); }

  // Touch-only devices get a keyboard-first notice and download nothing until they opt in.
  const phone = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  let wasmBeforeTap = false;
  phone.on("request", (request) => { if (request.url().endsWith(".wasm")) wasmBeforeTap = true; });
  phone.on("pageerror", (error) => failures.push(`phone page: ${error.message}`));
  await phone.goto(url);
  await phone.waitForSelector("#device-notice", { state: "visible", timeout: 30_000 });
  await phone.waitForTimeout(1_000);
  if (wasmBeforeTap) failures.push("phone: engine download started before the player opted in");
  const tide = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const downloads = [];
  tide.on('request', r => downloads.push(r.url()));
  tide.on('pageerror', e => failures.push('Tide: '+e.message));
  await tide.goto(new URL(await phone.getAttribute('a[href="../"]','href'),url).href);
  if (tide.url() !== home) failures.push('Classic did not link to Tide');
  // The site must open straight into the harbor, without pressing anything.
  await tide.waitForFunction(()=>Harbor.active&&document.querySelector('#harbor').offsetWidth>0);
  await tide.tap('#harbor .menu');
  await tide.locator('#choices button').filter({hasText:'原版潮燈祭畫面'}).click();
  await tide.tap('#atlas');
  await tide.waitForSelector('#choices button');
  await tide.keyboard.press('Escape');
  await tide.goto(home+'help/');
  await tide.waitForSelector('a[href="../classic/"]');
  await tide.goto(home+'tide/');
  await tide.waitForURL(home);
  if (downloads.some(x=>/\.(wasm|pck)(?:$|\?)/.test(x))) failures.push('Unexpected engine load');
  await tide.evaluate(()=>{if(Harbor.active)Harbor.hide()});
  await tide.tap('#sail');
  await tide.waitForSelector('#voyage .lit, #voyage span');
  await tide.locator('#choices button').filter({hasText:'西標'}).click();
  await tide.waitForFunction(()=>typeof VoyageVault!=='undefined');
  const verified=await tide.evaluate(async()=>{
    const disk=localStorage.getItem('echo.tide.1');
    const copy=await VoyageVault.latest(1);
    return !!disk && copy===disk && JSON.parse(copy).base.dials[0]===1;
  });
  if(!verified)failures.push('Browser archive missing after a completed action');
  await tide.close();
  await phone.tap("#load-anyway");
  await phone.waitForFunction(() => !document.getElementById("status"), null, { timeout: 120_000 });
  console.log("phone: notice shown, engine started after opt-in");
  await phone.close();

  // Simulate a missing asset on loopback. Never interrupt a remote server.
  const retry = await browser.newPage();
  await retry.route("**/*.pck", route => route.abort("failed"));
  await retry.goto(url);
  await retry.waitForSelector('#status-notice[role="alert"]', { timeout: 45_000 });
  await retry.unroute("**/*.pck");
  await retry.reload();
  await retry.waitForFunction(() => !document.getElementById("status"), null, { timeout: 120_000 });
  await retry.close();
  console.log("recovery: failed PCK request showed alert, reload succeeded");
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`PASS: web build boots and renders (${screenshotPath})`);
