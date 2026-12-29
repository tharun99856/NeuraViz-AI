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

async function frame(count = 1) {
  const jpeg = await page.screenshot({ type: "jpeg", quality: 95 });
  for (let i = 0; i < count; i++) {
    if (!ffmpeg.stdin.write(jpeg)) {
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
  }

  frames += count;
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

// ---------- the scenes: what is said, the caption, and what happens on screen ----------
const scenes = [
  {
    say: "Hello, I am Tharun Rathod. My project is Learning from Dry Borewells. It is a phone app that helps a farmer decide where to stop drilling.",
    async run() {
      await card(
        `${big("Learning from Dry Borewells")}<div>An app that helps a farmer decide where to stop drilling</div><div style="margin-top:44px;font-size:24px">Tharun Rathod | NeuraViz AI Challenge 2026-27</div>`,
      );
    },
  },
  {
    say: "In Rayalaseema, one borewell costs about one to one and a half lakh rupees. About half of them fail. The farmer loses the money, and nobody records why it failed.",
    async run() {
      await card(
        `${big("About half of new borewells fail")}<div>Each one costs about ₹1 to 1.5 lakh.<br>Nobody records why it failed.</div><div style="margin-top:44px;font-size:20px">Source: Deccan Chronicle, December 2026, on Rayalaseema</div>`,
      );
    },
  },
  {
    caption: "Before drilling: a depth to stop at (sample village, made-up records)",
    say: "This is the app, with a sample village. It looks at 23 old borewells near the farm. Its advice is, if you drill, plan to stop at 600 feet.",
    async run() {
      await openApp();
      await overlay(this.caption);
      await frame(50);
      await scrollTo(".two");
    },
  },
  {
    caption: "Each line is one borewell. Blue means water was found.",
    say: "Each line is one borewell. A blue dot means water was found. Eight borewells looked for water between 600 and 800 feet. None of them found it.",
    async run() {
      await overlay(this.caption);
      await frame(60);
      await moveTo(".stopline span");
    },
  },
  {
    caption: "Permission first. No name, phone number or photo is kept.",
    say: "To add an old bill, the app first asks the farmer for permission. It does not keep the name, the phone number or the photo.",
    async run() {
      await page.evaluate(() => {
        location.hash = "bill";
      });
      await wait(300);
      await overlay(this.caption);
      await frame(90);
      await tap("[data-consent=advice]");
    },
  },
  {
    caption: "The app reads the bill and checks the sum",
    say: "The app reads the bill photo and works out the sum again. This sample bill matches, so it can be used.",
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
      await frame(95);
      await scrollTo("#check");
    },
  },
  {
    caption: "This bill does not add up, so it is refused",
    say: "This next bill does not match. The difference is 29,900 rupees. So the app refuses it.",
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
    caption: "The farmer gets a code, and can delete the record at any time",
    say: "After a good bill is saved, the farmer gets a code. With this code, the record can be deleted at any time.",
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
      await frame(25);
      await tap("[data-act=save-bill]");
      await page.evaluate(() => window.scrollTo(0, 0));
      await moveTo(".code");
    },
  },
  {
    caption: "While drilling: continue or stop, with the reason",
    say: "While drilling, the app says continue or stop. In this sample, at 600 feet, it says stop. It also tells the farmer the reason.",
    async run() {
      await page.evaluate(() => {
        location.hash = "drill";
      });
      await wait(300);
      await overlay(this.caption);
      await frame(40);
      await tap("[data-act=play]");
      await page.evaluate(() => window.scrollTo(0, 0));
      park();
      await scrollTo(".drill .advice", 90);
    },
  },
  {
    caption: "New village with no bills: the app does not guess",
    say: "What if a new village has no bills? Then the app does not guess. It says there is not enough evidence. It asks the volunteer to collect the ten closest bills first.",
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
      await frame(225);
      await scrollTo(".todo", 90);
    },
  },
  {
    caption: "When enough bills come in, advice begins",
    say: "When enough bills are added, the advice begins. At first, the app marks it as early advice.",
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
        await frame(6);
      }

      await scrollTo(".advice", 60);
    },
  },
  {
    caption: "Tested on 16,615 real wells in the USA",
    say: "I tested the method on 16,615 real wells in the USA. Between 100 and 200 feet, the plots rated best found water 38 percent of the time. The plots rated worst found it only 10 percent of the time.",
    async run() {
      await page.evaluate(() => {
        location.hash = "tests";
      });
      await page.waitForSelector(".proof");
      await wait(300);
      await overlay(this.caption);
      await frame(120);
      await scrollTo(".proof .bars", 130);
    },
  },
  {
    say: "It is not yet proven in Andhra Pradesh. The next step is a test in one village. Farmers have already paid for this knowledge. My app helps the next farmer use it. Please try the app. Thank you.",
    async run() {
      await card(
        `${big("Farmers have already paid for this knowledge", 64)}<div>Next step: a test in one village in Andhra Pradesh.<br>No farmer should rely on the app before that.</div><div style="margin-top:44px;font-size:30px;font-weight:700">Try the app: ${LINK.replace("https://", "").replace(/\/$/, "")}</div><div style="font-size:24px">Tharun Rathod</div>`,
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
for (const scene of scenes) {
  const start = frames;
  await scene.run();
  const needed = Math.round((scene.say.split(/\s+/).length / WORDS_PER_SECOND + 1.6) * FPS);
  await frame(Math.max(FPS, needed - (frames - start)));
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
const lines = scenes.map(
  (scene, i) =>
    `PART ${i + 1}   (${clock(times[i][0])} to ${clock(times[i][1])})\r\n${scene.say}\r\n`,
);
fs.writeFileSync(
  new URL("Script.txt", outDir),
  `\uFEFFDEMO VIDEO SCRIPT\r\nSpeak slowly. Stop for 2 seconds after each part.\r\n\r\n${lines.join("\r\n")}`,
);
