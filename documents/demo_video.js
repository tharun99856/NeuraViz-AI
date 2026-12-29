// Records the silent demo video and writes the matching script (npm start first).
// Usage: node documents/demo_video.js <path to ffmpeg>
import fs from "node:fs";
import { spawn } from "node:child_process";
import puppeteer from "puppeteer-core";

const FPS = 30;
const APP = "http://localhost:4173/";
const LINK = "https://tharun99856.github.io/NeuraViz-AI/";
const WORDS_PER_SECOND = 2.1; // slow, clear speech
const outDir = new URL("../video/", import.meta.url);
const outFile = (name) => decodeURIComponent(new URL(name, outDir).pathname.slice(1));
fs.mkdirSync(outDir, { recursive: true });

const ffmpeg = spawn(
  process.argv[2] ?? "ffmpeg",
  `-y -loglevel error -f image2pipe -framerate ${FPS} -c:v mjpeg -i - -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -vf scale=1920:1080:in_range=pc:out_range=tv -movflags +faststart`
    .split(" ")
    .concat(outFile("Demo-video-no-voice.mp4")),
  { stdio: ["pipe", "inherit", "inherit"] },
);
const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let frames = 0;
let sceneStart = 0;

// Length of each scene in frames, measured from the voice recording if there is one.
const voiceFile = new URL("voice-frames.json", outDir);
const voice = fs.existsSync(voiceFile) ? JSON.parse(fs.readFileSync(voiceFile)) : null;

async function frame(count = 1) {
  const jpeg = await page.screenshot({ type: "jpeg", quality: 95 });
  for (let i = 0; i < count; i++) {
    if (!ffmpeg.stdin.write(jpeg)) {
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
  }

  frames += count;
}

/** Holds the picture until this many seconds into the scene. */
async function until(seconds) {
  await frame(Math.max(0, Math.round(seconds * FPS) - (frames - sceneStart)));
}

// ---------- caption bar and pointer, drawn on top of the app ----------
const pointer = { x: 1100, y: 560 };

async function overlay(caption) {
  await page.evaluate(
    (caption, x, y) => {
      if (!document.querySelector("#cap")) {
        document.head.insertAdjacentHTML(
          "beforeend",
          `<style>*{animation:none!important;transition:none!important;scroll-behavior:auto!important}
          body{padding-bottom:110px!important} #foot{display:none!important}
          #cap{position:fixed;left:0;right:0;bottom:0;z-index:99;background:#17211F;color:#fff;font:600 25px/1.25 "Anek Telugu Variable",sans-serif;padding:17px 40px 13px;text-align:center}
          #ptr{position:fixed;left:0;top:0;z-index:100;width:30px;height:30px;pointer-events:none}
          #ptr.tap::after{content:"";position:absolute;left:-17px;top:-17px;width:40px;height:40px;border-radius:50%;background:#0B6FB866}</style>`,
        );
        document.body.insertAdjacentHTML(
          "beforeend",
          `<div id="cap"></div><div id="ptr"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M3 2l7 19 3-8 8-3z" fill="#17211F" stroke="#fff" stroke-width="1.6"/></svg></div>`,
        );
      }

      document.querySelector("#cap").textContent = caption;
      document.querySelector("#ptr").style.transform = `translate(${x}px,${y}px)`;
    },
    caption,
    pointer.x,
    pointer.y,
  );
}

/** Moves the pointer to the edge, so that it does not cover the words. */
function park() {
  pointer.x = 1244;
  pointer.y = 600;
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

async function moveTo(selector) {
  const box = await page.$eval(selector, (e) => {
    const r = (e.closest("label") ?? e).getBoundingClientRect();
    const own = e.getBoundingClientRect();
    const b = own.width > 1 ? own : r;
    return { x: b.x + Math.min(b.width / 2, 90), y: b.y + b.height / 2 };
  });
  const from = { ...pointer };
  for (let i = 1; i <= 20; i++) {
    pointer.x = from.x + (box.x - from.x) * ease(i / 20);
    pointer.y = from.y + (box.y - from.y) * ease(i / 20);
    await page.$eval(
      "#ptr",
      (e, x, y) => (e.style.transform = `translate(${x}px,${y}px)`),
      pointer.x,
      pointer.y,
    );
    await frame();
  }
}

async function tap(selector) {
  await moveTo(selector);
  await page.$eval("#ptr", (e) => e.classList.add("tap"));
  await frame(8);
  await page.$eval(selector, (e) => e.click());
  await wait(350);
  await page.$eval("#ptr", (e) => e.classList.remove("tap"));
  await frame(4);
}

async function scrollTo(selector, gap = 24) {
  const [from, to] = await page.$eval(
    selector,
    (e, gap) => [
      scrollY,
      Math.max(
        0,
        Math.min(
          e.getBoundingClientRect().top + scrollY - gap,
          document.documentElement.scrollHeight - innerHeight,
        ),
      ),
    ],
    gap,
  );
  if (Math.abs(to - from) < 4) {
    return;
  }

  for (let i = 1; i <= 24; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), from + (to - from) * ease(i / 24));
    await frame();
  }
}

async function openApp() {
  await page.goto(APP);
  await page.waitForSelector(".advice");
  await page.evaluate(() => document.fonts.ready);
  await wait(400);
}

async function card(html) {
  await page.goto(APP);
  await page.evaluate((html) => {
    document.body.innerHTML = `<div style="position:fixed;inset:0;background:#8A3A1C;color:#fff;padding:0 90px;display:flex;flex-direction:column;justify-content:center;font:500 30px/1.4 'Anek Telugu Variable',sans-serif">${html}</div>`;
  }, html);
  await page.evaluate(() => document.fonts.ready);
  await wait(300);
}

const big = (text, size = 76) =>
  `<div style="font-size:${size}px;line-height:1.05;font-weight:700;font-stretch:82%;margin-bottom:22px">${text}</div>`;

/** A simple picture of holes in the ground. Blue at the bottom means water was found. */
function drawing(holes) {
  const shapes = holes
    .map(
      ({ x, depth, wet }) =>
        `<rect x="${x - 13}" y="100" width="26" height="${depth}" rx="3" fill="#17211F"/>` +
        (wet
          ? `<ellipse cx="${x}" cy="${100 + depth}" rx="50" ry="21" fill="#3FA4F0"/>`
          : `<path d="M${x - 17} ${depth + 112}l34 34m0-34l-34 34" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`),
    )
    .join("");
  const plants = [30, 140, 260, 380, 490]
    .map(
      (x) =>
        `<path d="M${x} 98V66m0 14q-18-2-20-20 18 2 20 20m0-8q18-2 20-20-18 2-20 20" stroke="#0F6B45" stroke-width="5" fill="#2E9A68"/>`,
    )
    .join("");
  return `<svg viewBox="0 0 520 520" width="520"><rect width="520" height="100" fill="#DDEFFB"/><rect y="98" width="520" height="150" fill="#C98A5B"/><rect y="245" width="520" height="275" fill="#8C8F8C"/>${plants}${shapes}</svg>`;
}

// ---------- the scenes: what is said, the caption, and what happens on screen ----------
const scenes = [
  {
    say: "Hi! I am Tharun. Let me tell you a small story, about a farmer and water.",
    async run() {
      await card(
        `${big("A farmer, a hole, and some water")}<div>Learning from Dry Borewells</div><div style="margin-top:44px;font-size:24px">Tharun Rathod | NeuraViz AI Challenge 2026-27</div>`,
      );
    },
  },
  {
    say: "Imagine a farmer called Ramu. His plants need water. So he digs a very deep hole, called a borewell. It costs one lakh rupees or more. But about half the time, no water comes. And his money is gone.",
    async run() {
      await card(
        `<div style="display:grid;grid-template-columns:1fr 520px;gap:50px;align-items:center"><div>${big("Half the time, no water")}<div>One hole costs ₹1 lakh or more.</div><div style="margin-top:30px;font-size:19px">Source: Deccan Chronicle, December 2026, on Rayalaseema</div></div>${drawing([{ x: 260, depth: 330 }])}</div>`,
      );
    },
  },
  {
    say: "Here is the sad part. His neighbours already dug holes. Some found water, and some did not. But those old bills just sit in a drawer. So I made an app that learns from them.",
    async run() {
      await card(
        `<div style="display:grid;grid-template-columns:1fr 520px;gap:50px;align-items:center"><div>${big("The neighbours already know")}<div>Their old bills say how deep they went.</div></div>${drawing(
          [
            { x: 80, depth: 190, wet: true },
            { x: 200, depth: 330 },
            { x: 320, depth: 230, wet: true },
            { x: 440, depth: 340 },
          ],
        )}</div>`,
      );
    },
  },
  {
    caption: "Ramu's farm (a made-up village): plan to stop at 600 feet",
    say: "This is my app. It looks at the old holes near Ramu's farm. Then it tells him, if you dig, plan to stop at 600 feet.",
    async run() {
      await openApp();
      await overlay(this.caption);
      await frame(50);
      await scrollTo(".two");
    },
  },
  {
    caption: "One line = one hole. Blue dot = water!",
    say: "See these lines? Each line is one hole. A blue dot means, yes, water! Now look below the red line. Eight holes went there. Zero water! So going deeper is probably a waste of money.",
    async run() {
      await overlay(this.caption);
      await until(6.2);
      await moveTo(".stopline span");
    },
  },
  {
    caption: "First, the app asks: is it okay?",
    say: "How does the app learn? From old bills. But first, it asks the farmer, is it okay? It never keeps his name, his phone number, or the photo of the bill.",
    async run() {
      await page.evaluate(() => {
        location.hash = "bill";
      });
      await wait(300);
      await overlay(this.caption);
      await until(5.6);
      await tap("[data-consent=advice]");
    },
  },
  {
    caption: "It checks the maths, like a teacher checking homework",
    say: "Now I show it a bill. The app reads it, and does the maths again. Just like a teacher checking homework. This one is correct!",
    async run() {
      await overlay(this.caption);
      await scrollTo("[data-act=sample-good]", 130);
      await tap("[data-act=sample-good]");
      await frame(20);
      await page.waitForFunction(
        () => document.querySelector("#check")?.innerText.includes("match."),
        { timeout: 60000 },
      );
      await wait(300);
      await overlay(this.caption);
      await scrollTo(".photo", 16);
      await until(4.8);
      await scrollTo("#check");
    },
  },
  {
    caption: "Wrong maths? The app says no.",
    say: "But look at this one. The numbers do not add up. So the app says no.",
    async run() {
      await overlay(this.caption);
      await scrollTo("[data-act=sample-bad]", 130);
      await tap("[data-act=sample-bad]");
      await page.waitForFunction(
        () => document.querySelector("#check")?.innerText.includes("differ"),
        { timeout: 60000 },
      );
      await wait(300);
      await scrollTo("#check .sum", 330);
    },
  },
  {
    caption: "A secret code to delete it any time",
    say: "The farmer also gets a secret code. If he changes his mind, he gives the code, and his record is deleted.",
    async run() {
      // The good bill is loaded again off screen, then saved on screen.
      await page.$eval("[data-act=sample-good]", (e) => e.click());
      await page.waitForFunction(
        () => document.querySelector("#check")?.innerText.includes("match."),
        { timeout: 60000 },
      );
      await page.$eval("[data-pick=wet][value=yes]", (e) => e.click());
      await page.$eval("[data-f=waterFt]", (e) => {
        e.value = "380";
        e.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await page.$eval("[data-pick=still][value=yes]", (e) => e.click());
      await page.$eval("[data-pick=where][value=sample]", (e) => e.click());
      await wait(200);
      await overlay(this.caption);
      await page.$eval("[data-act=save-bill]", (e) => e.scrollIntoView({ block: "center" }));
      await until(0.4);
      await tap("[data-act=save-bill]");
      await page.evaluate(() => window.scrollTo(0, 0));
      await moveTo(".code");
    },
  },
  {
    caption: "While digging: keep going, or stop",
    say: "When the machine is digging, the app keeps helping. Keep going. Keep going. Now stop! And it tells him why.",
    async run() {
      await page.evaluate(() => {
        location.hash = "drill";
      });
      await wait(300);
      await overlay(this.caption);
      await until(0.6);
      await tap("[data-act=play]");
      await page.evaluate(() => window.scrollTo(0, 0));
      park();
      await scrollTo(".drill .advice", 90);
    },
  },
  {
    caption: "No bills yet? The app says: I don't know",
    say: "What if nobody in the village has shared a bill yet? Then the app is honest. It says, I don't know yet. Please bring me the ten closest bills first.",
    async run() {
      await page.evaluate(() => {
        location.hash = "before";
      });
      await wait(300);
      await page.select("[data-set=site]", "new");
      await wait(300);
      park();
      await overlay(this.caption);
      await frame(45);
      await scrollTo(".two");
      await until(9.9);
      await scrollTo(".todo", 90);
    },
  },
  {
    caption: "More bills, more help",
    say: "When enough bills come in, it starts to help. It is like a new student. The more it sees, the more it learns.",
    async run() {
      await overlay(this.caption);
      await scrollTo(".controls", 20);
      for (let bills = 1; bills <= 12; bills++) {
        await page.$eval(
          "[data-live=bills]",
          (e, bills) => {
            e.value = bills;
            e.dispatchEvent(new Event("input", { bubbles: true }));
          },
          bills,
        );
        await frame(8);
      }

      await scrollTo(".advice", 60);
    },
  },
  {
    caption: "Tested on 16,615 real wells in America",
    say: "Does it work? I tested it on more than sixteen thousand real wells in America. I looked between 100 and 200 feet deep. In the places my app liked most, about 4 out of 10 found water. In the places it liked least, only 1 out of 10.",
    async run() {
      await page.evaluate(() => {
        location.hash = "tests";
      });
      await page.waitForSelector(".proof");
      await wait(300);
      await overlay(this.caption);
      await until(7.2);
      await scrollTo(".proof .bars", 130);
    },
  },
  {
    say: "But I have not tested it in our villages yet. That is my next step. Until then, no farmer should depend on it. Every dry hole can teach us something. My app helps the next farmer learn from it. Try it yourself. Thank you!",
    async run() {
      await card(
        `${big("Every dry hole can teach us something", 66)}<div>Next step: test it in one village in Andhra Pradesh.<br>Until then, no farmer should depend on it.</div><div style="margin-top:44px;font-size:30px;font-weight:700">Try the app: ${LINK.replace("https://", "").replace(/\/$/, "")}</div><div style="font-size:24px">Tharun Rathod</div>`,
      );
    },
  },
];

// ---------- record ----------
const clock = (f) => {
  const s = Math.round(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const times = [];
for (const [i, scene] of scenes.entries()) {
  const start = (sceneStart = frames);
  await scene.run();
  const needed =
    voice?.[i] ?? Math.round((scene.say.split(/\s+/).length / WORDS_PER_SECOND + 1.6) * FPS);
  if (frames - start > needed) {
    throw new Error(`Part ${i + 1} needs ${frames - start} frames but has ${needed}.`);
  }

  await frame(needed - (frames - start));
  times.push([start, frames]);
  console.log(clock(start), "to", clock(frames), scene.caption ?? "card");
}

ffmpeg.stdin.end();
await new Promise((r) => ffmpeg.on("close", r));
await browser.close();
console.log("length", clock(frames), "| page errors:", errors.length ? errors : "none");
fs.writeFileSync(
  new URL("timings.json", outDir),
  JSON.stringify(times.map(([a, b], i) => ({ from: a / FPS, to: b / FPS, say: scenes[i].say }))),
);

if (voice) {
  process.exit();
}

const lines = scenes.map(
  (scene, i) =>
    `PART ${i + 1}   (${clock(times[i][0])} to ${clock(times[i][1])})\r\n${scene.say}\r\n`,
);
fs.writeFileSync(
  new URL("Script.txt", outDir),
  `\uFEFFDEMO VIDEO SCRIPT\r\nSpeak slowly. Stop for 2 seconds after each part.\r\n\r\n${lines.join("\r\n")}`,
);
