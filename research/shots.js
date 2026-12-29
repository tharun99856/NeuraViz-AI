// Takes the screenshots used in the report and slides, from the running app (npm start first).
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const out = new URL("./shots/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const p = await b.newPage();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const outside = [];
p.on("request", (r) => {
  if (!/^(http:\/\/localhost:4173|data:|blob:)/.test(r.url())) {
    outside.push(r.url());
  }
});
const go = async (h, w = 1180, hh = 900) => {
  await p.setViewport({ width: w, height: hh, deviceScaleFactor: 2 });
  await p.goto("about:blank");
  await p.goto("http://localhost:4173/#" + h);
  await wait(1500);
};

const shot = async (name, sel, pad = 0) => {
  const e = await p.$(sel);
  const q = await e.boundingBox();
  await p.screenshot({
    path: decodeURIComponent(new URL(name + ".png", out).pathname.slice(1)),
    clip: { x: q.x - pad, y: q.y - pad, width: q.width + 2 * pad, height: q.height + 2 * pad },
  });
};

const click = (s) => p.$eval(s, (e) => e.click());
await go("before");
await shot("slip", ".two", 16);
await shot("ground", ".ground");
await go("bill", 520);
await click("[data-consent=advice]");
await click("[data-act=sample-bad]");
await p.waitForSelector("#check", { timeout: 60000 });
await wait(300);
await shot("check-bad", "#check");
await click("[data-act=sample-good]");
await wait(500);
await p.waitForSelector("#check", { timeout: 60000 });
await wait(300);
await shot("check-good", "#check");
await go("bill");
await click("[data-consent=advice]");
await shot("consent", ".card");
await go("drill");
await click("[data-act=play]");
await wait(400);
await shot("drill-say", ".drill .advice", 12);
await shot("drill-log", ".logbox", 12);
await go("before");
await p.select("[data-set=site]", "new");
await wait(400);
await shot("new", ".two", 16);
await go("before", 390, 844);
await p.$eval(".advice", (e) => scrollTo(0, e.offsetTop - 10));
await wait(300);
await p.screenshot({ path: decodeURIComponent(new URL("phone.png", out).pathname.slice(1)) });
// Save one sample bill, to show the code the owner gets and what is kept.
await go("bill", 520);
await click("[data-consent=advice]");
await click("[data-act=sample-good]");
await p.waitForFunction(() => document.querySelector("#check")?.innerText.includes("match."), {
  timeout: 60000,
});
await click("[data-pick=wet][value=yes]");
await p.$eval("[data-f=waterFt]", (e) => {
  e.value = "380";
  e.dispatchEvent(new Event("input", { bubbles: true }));
});
await click("[data-pick=still][value=yes]");
await click("[data-pick=where][value=sample]");
await click("[data-act=save-bill]");
await wait(400);
await shot("saved", ".advice", 12);
await p.evaluate(() => (location.hash = "records"));
await wait(400);
await shot("records", ".card");
console.log("errors:", errors, "| requests to other sites:", outside);
await b.close();
