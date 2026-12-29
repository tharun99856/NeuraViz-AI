// Builds the app walkthrough from the screenshots taken by research/shots.js.
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";

const at = (p) => new URL(p, import.meta.url);
const APP = "https://tharun99856.github.io/NeuraViz-AI/";
const VIDEO = "https://youtu.be/0qtyMa719s4";
const CODE = "https://github.com/tharun99856/NeuraViz-AI";

const picture = (file, alt) => `<img src="${at(`../research/shots/${file}.png`)}" alt="${alt}">`;

const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Learning from Dry Borewells: app walkthrough</title>
<link rel="stylesheet" href="${at("../app/vendor/font/font.css")}">
<style>
  @page { size: A4; margin: 18mm 19mm 18mm; }
  * { box-sizing: border-box; }
  body { font: 10.6pt/1.5 "Anek Telugu Variable", sans-serif; color: #17211F; margin: 0; }
  h1 { font-size: 30pt; line-height: 1; font-stretch: 82%; margin: 0 0 8px; }
  h2 { font-size: 17pt; line-height: 1.15; font-stretch: 88%; margin: 0 0 6px; }
  p { margin: 0 0 8px; }
  a { color: #0B6FB8; }
  img { display: block; width: 100%; border: 1px solid #CDD5D2; border-radius: 6px; }
  img[src*="check-"] { padding: 10px 12px; }
  section { break-inside: avoid; margin-top: 24px; }
  .try { background: #EAF1F7; border-radius: 6px; padding: 7px 12px 5px; margin: 0 0 12px; }
  .links { margin: 14px 0; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .page { break-before: page; margin-top: 0; }
</style>
<h1>App walkthrough</h1>
<p>Learning from Dry Borewells, by Tharun Rathod. NeuraViz AI Challenge 2026-27.</p>
<p class="links"><b>Open the app:</b> <a href="${APP}">${APP}</a><br>
<b>Watch the demo:</b> <a href="${VIDEO}">${VIDEO}</a> (2 minutes 36 seconds)<br>
<b>See the code:</b> <a href="${CODE}">${CODE}</a></p>
<p>The app opens on a phone or a computer, with no account. It starts in English, and Telugu is one tap away. The sample village, its borewells and its bills are all made up.</p>

<section>
  <h2>1. Before drilling: where to stop</h2>
  <p>Each line is one nearby borewell, drawn to its depth. The advice gives a chance and a cost, never a promise.</p>
  <p class="try"><b>Try it:</b> open the app. The sample village shows first.</p>
  ${picture("slip", "Advice to plan to stop at 600 feet, beside a picture of 23 borewells")}
</section>

<section class="page">
  <h2>2. Add a borewell: consent comes first</h2>
  <p>This answers the judges' question about farmers' privacy. No bill can be added until the owner agrees.</p>
  <p class="try"><b>Try it:</b> open "Add a borewell" and tick the first box.</p>
  <div style="width: 72%">${picture("consent", "Consent text listing the six facts that are kept, with two tick boxes")}</div>
</section>

<section>
  <h2>3. The bill is checked, not trusted</h2>
  <p>The app reads the photo on the phone and works the sum out again. A bill that does not add up is refused.</p>
  <p class="try"><b>Try it:</b> tap "Try a sample bill", then "Try a bill that does not add up".</p>
  <div class="two">${picture("check-good", "A bill whose totals match")}${picture("check-bad", "A bill whose totals differ by 29,900 rupees")}</div>
</section>

<section class="page">
  <h2>4. The owner gets a code to delete the record</h2>
  <p>Only a few facts are kept. The name, phone number, photo and exact spot are not saved. The code removes the record at any time.</p>
  <p class="try"><b>Try it:</b> save a sample bill, then open "Records and privacy".</p>
  <div class="two">${picture("saved", "Saved, with a code for the owner")}${picture("records", "The list of facts kept for one borewell")}</div>
</section>

<section>
  <h2>5. While drilling: continue or stop</h2>
  <p>The helper enters the depth, the rock and the time for each rod. The app says continue or stop, and why.</p>
  <p class="try"><b>Try it:</b> open "While drilling" and tap "Play the sample from the proposal".</p>
  <div class="two">${picture("drill-say", "Stop here, with the reasons")}${picture("drill-log", "Log of four depths with the advice given at each")}</div>
</section>

<section class="page">
  <h2>6. A new village with no bills</h2>
  <p>This answers the judges' second question. With no records nearby, the app refuses to give a stopping depth. It shows the official district figure as background and says whose bills to ask for first.</p>
  <p class="try"><b>Try it:</b> go to "Before drilling" and change the place to "New village". Then move the "Bills collected so far" slider and watch the advice begin.</p>
  ${picture("new", "Not enough evidence to advise you yet, with the district figure and steps to begin")}
</section>

<section>
  <h2>7. Test results</h2>
  <p>The last screen shows how the method did on real wells in the USA, and what is not proven yet. The final report explains these results. No farmer should rely on the app until a village pilot passes.</p>
</section>
</html>`;

fs.writeFileSync(at("./walkthrough.html"), html);
const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--allow-file-access-from-files"],
});
const page = await browser.newPage();
await page.goto(at("./walkthrough.html").href, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: fileURLToPath(at("../submission/3-App-Walkthrough.pdf")),
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
});
await browser.close();
