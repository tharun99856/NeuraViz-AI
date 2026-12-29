// Builds the final report. Every test figure is read from app/data/results.json.
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import { bars, coldChart, honestChart } from "../app/js/charts.js";
import { START_FIGURES } from "../app/js/district.js";

const at = (p) => new URL(p, import.meta.url);
const r = JSON.parse(fs.readFileSync(at("../app/data/results.json")));
const n = (x) => x.toLocaleString("en-IN");
const p1 = (x) => x.toFixed(1);
const pc = (x) => Math.round(100 * x) + "%";
const P = (v) => r.policy.find((x) => x.value === v);
const F = r.fixedStop.find((x) => x.fixed === 400);
const save = (x) => p1(100 * (1 - x.spentAdvice / x.spent)) + "%";
const miss = (x) => p1((100 * x.wetMissed) / x.wet) + "%";
const cold = (b) => r.coldStart.points.find((x) => x.bills === b);
const priv = (k) => r.privacy.find((x) => x.km === k);
const d = r.sameDepth[0];
const B = r.bills;
const keep = Math.round((100 * priv(0.5).better) / priv(0).better);
const by = (k) => {
  let dry = 1;
  return START_FIGURES[k].chance200.map((h) => {
    dry *= 1 - h;
    return pc(1 - dry);
  });
};

const shot = (f, w, alt) =>
  `<img src="${at(`../research/shots/${f}.png`)}" style="width:${w}" alt="${alt}">`;
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Learning from Dry Borewells: final report</title>
<link rel="stylesheet" href="${at("../app/vendor/font/font.css")}"><style>
@page { size: A4; margin: 19mm 19mm 20mm; }
:root { --ink:#17211F; --soft:#51605C; --line:#CDD5D2; --soil:#8A3A1C; --rust:#B4512A; --water:#0B6FB8; }
* { box-sizing: border-box; } body { font: 10.6pt/1.5 "Anek Telugu Variable", sans-serif; color: var(--ink); margin: 0; }
h1 { font-size: 34pt; line-height: 1; font-stretch: 82%; font-weight: 700; margin: 0 0 8px; } .sub { font-size: 14pt; line-height: 1.3; margin: 0 0 12px; color: var(--soft); } .by { margin: 0 0 20px; }
h2 { font-size: 18pt; line-height: 1.15; font-stretch: 88%; font-weight: 700; margin: 26px 0 8px; break-after: avoid; } h3 { font-size: 12pt; font-weight: 700; margin: 16px 0 4px; break-after: avoid; }
p { margin: 0 0 8px; } ul, ol { margin: 0 0 8px; padding-left: 18px; } li { margin-bottom: 4px; } p, li { orphans: 3; widows: 3; }
table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 9.6pt; line-height: 1.38; } th { text-align: left; color: var(--soft); font-weight: 600; } th, td { padding: 6px 12px 5px 0; border-bottom: 1px solid var(--line); vertical-align: top; } tr, table { break-inside: avoid; } .r { text-align: right; padding-right: 0; white-space: nowrap; }
figure { margin: 12px 0 16px; break-inside: avoid; } figure img { display: block; border-radius: 6px; } figcaption { font-size: 9pt; color: var(--soft); margin-top: 6px; }
.key { background: #EAF1F7; border-radius: 8px; padding: 14px 18px 8px; margin: 4px 0 14px; break-inside: avoid; } .limit { background: #FBE9DF; border-radius: 8px; padding: 10px 16px 4px; margin: 10px 0 14px; break-inside: avoid; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; align-items: start; } .pair figure { margin-top: 4px; }
svg { width: 100%; display: block; } svg text { font: 13px "Anek Telugu Variable"; fill: var(--soft); } svg .lab { fill: var(--ink); font-weight: 600; } .grid { stroke: #DCE3E0; } .ref { stroke: #7D8B87; stroke-width: 1.5; } .hit { fill: none; } circle.est { fill: var(--water); } circle.cmp { fill: var(--rust); } .line { fill: none; stroke-width: 2.5; } .line.est { stroke: var(--water); } .line.cmp { stroke: var(--rust); }
.bars { display: grid; gap: 5px; margin: 8px 0; } .b { display: grid; grid-template-columns: 172px 1fr 44px; gap: 10px; align-items: center; font-size: 9.6pt; } .bt { height: 11px; background: #EEF2F0; } .bt i { display: block; height: 100%; border-radius: 0 3px 3px 0; -webkit-print-color-adjust: exact; } .est { background: var(--water); } .cmp { background: var(--rust); } .grey { background: #7D8B87; } .bv { font-weight: 700; }
.src li { font-size: 9pt; line-height: 1.4; overflow-wrap: anywhere; } .hold { break-inside: avoid; }
a { color: var(--water); }
</style><body>
<h1>Learning from Dry Borewells</h1><p class="sub">Using AI and old drilling bills to help a farmer decide where to stop, before the money is lost</p><p class="by"><b>Tharun Rathod</b>. Final report, NeuraViz AI Challenge 2026-27<br><b>Try the app:</b> <a href="https://tharun99856.github.io/NeuraViz-AI/">https://tharun99856.github.io/NeuraViz-AI/</a><br><b>Watch the demo:</b> <a href="https://youtu.be/0qtyMa719s4">https://youtu.be/0qtyMa719s4</a><br><b>See the code:</b> <a href="https://github.com/tharun99856/NeuraViz-AI">https://github.com/tharun99856/NeuraViz-AI</a></p>

<div class="key"><h3 style="margin-top:0">In short</h3>
<p>A farmer in Rayalaseema pays ₹1 to 1.5 lakh for a borewell, and about half of them fail [1]. What each failure taught is lost. My proposal was to learn from the old drilling bills. For this stage I turned it into a working app and tested it.</p>
<ul><li><b>It works on a phone.</b> It reads a bill photo, checks the sum, tells the farmer where to plan to stop, and advises again while the drill is running.</li>
<li><b>The method was tested on real wells.</b> On ${n(r.main.wells)} real hard-rock wells, plots it rated best found water between 100 and 200 feet ${pc(d.bestFifth.happened)} of the time. Plots it rated worst did so ${pc(d.worstFifth.happened)} of the time. These wells are in the USA, because no public set of Andhra bills exists.</li>
<li><b>Both points in the judges' feedback are answered</b>, with a privacy design and a cold-start plan that were built and measured, not only written down.</li></ul>
<p><b>What is still unproven:</b> how well it works in an Andhra village. A pilot has to show that, and no farmer should rely on the app before then.</p></div>

<h2>1. The problem</h2>
<p>In October and November 2026, more than 10,000 borewells were drilled in Kurnool, Nandyal, Kadapa and Annamayya districts. The groundwater department estimates that over 5,000 failed. Farmers spent more than ₹150 crore in those two months [1].</p>
<p>Drilling deeper is not a sure answer. The same report puts the average depth at about 800 feet in Kurnool district and 850 feet in Kadapa. Yet in Central Ground Water Board tests in Kadapa, about 80% of the water-bearing cracks were within 100 metres, or 330 feet [2]. In Annamayya, next door, 29% were below 150 metres [3]. Water levels have also fallen by more than 14 metres on average [1], so shallow cracks that once held water may now be empty. The right stopping depth is local, and it changes. That is why it has to be learnt from recent borewells nearby.</p>
<p>The driller is paid by the foot, and nobody records the dry holes. The farmer decides alone.</p>

<h2>2. What I built</h2>
<p>The app opens from a link, needs no account, and works in English and Telugu. After the first visit it opens without a signal, and once one bill has been read, bill reading works offline too. It has no server: everything happens on the phone, so running it costs almost nothing.</p>
<h3>Before drilling: the advice slip</h3>
<p>Each line in the picture is one borewell drawn to its real depth. Blue marks where water was found. The farmer sees the evidence as well as the advice, and can listen to it or print it. The sample village below uses the same made-up figures as my proposal, and the app reaches the same advice from the records themselves.</p>
<figure>${shot("slip", "100%", "Advice slip: plan to stop at 600 feet, with 23 nearby borewells drawn to depth")}<figcaption>The app with the sample village. All 23 borewells are made up.</figcaption></figure>
<div class="pair hold" style="grid-template-columns: 200px 1fr"><figure>${shot("phone", "200px", "The same advice on a phone")}</figure><div><h3>On the farmer's phone</h3><p>The app opens in English. One tap changes the farmer's screens to Telugu. The test results stay in English. The phone can read the advice aloud in English, or in Telugu if it has a Telugu voice. If not, a volunteer reads it out. The Telugu wording still needs a check by farmers and native readers.</p>
<h3>How the stopping depth is chosen</h3><p>The app weighs the chance of water in each stretch against what that stretch costs to drill, and what a working borewell is worth to the farmer. The farmer sets that last figure.</p><p>If no depth is worth its cost, the app says the records do not support drilling at all.</p></div></div>
<div class="hold"><h3>Reading the bill, and not trusting the reading</h3>
<p>A text-reading AI model runs inside the phone. The app then works the bill out again from the depth and rates. If the totals differ, the bill is refused until a person corrects the misread figure. If the figures were read correctly and still do not add up, the bill is left out.</p>
<div class="pair"><figure>${shot("check-good", "100%", "A bill whose totals match")}<figcaption>420 feet: the totals match, so it is accepted.</figcaption></figure><figure>${shot("check-bad", "100%", "A bill whose totals do not match")}<figcaption>620 feet claimed on the same total: refused.</figcaption></figure></div></div>
<div class="hold"><h3>While drilling</h3>
<p>The helper enters the depth, the kind of rock and the minutes per rod. The app says continue or stop, and why. The prediction is saved before drilling starts and cannot be changed later, so results can be compared honestly.</p>
<div class="pair" style="grid-template-columns: 4fr 5fr"><figure>${shot("drill-say", "100%", "Stop here, with reasons")}</figure><figure>${shot("drill-log", "100%", "Log of depth, rock, time and message")}</figure></div></div>
<h3>Which AI parts exist today</h3>
<table><tr><th>Part from the proposal</th><th>Status now</th></tr>
<tr><td>Bill reader and sum check</td><td><b>Built and measured</b> on 200 sample bills in English. Real handwriting and Indian scripts are not tested.</td></tr>
<tr><td>Water estimate</td><td><b>Built and tested</b> on ${n(r.wells)} real wells in the USA</td></tr>
<tr><td>Advice writer</td><td><b>Built.</b> Fixed sentences in two languages with figures copied from the estimate, so it cannot invent a number</td></tr>
<tr><td>Rock scanner</td><td><b>First step only.</b> It measures how much of a photo is rusty brown. The helper names the rock. It does not change the estimate, because it has not been shown to help.</td></tr>
<tr><td>Drill listener</td><td><b>Rod timer only,</b> as planned for the first year</td></tr>
<tr><td>Voice interview, satellite check</td><td><b>Not built.</b> A borewell with a lost bill can be typed in from memory and counts for half.</td></tr></table>

<h2>3. The judges' first question: farmers' privacy</h2>
<p>The feedback asked for a clear privacy strategy for collecting bills. My answer is to hold as little as possible, so that there is little to leak.</p>
<table><tr><th style="width:27%">Promise</th><th>How the app keeps it</th></tr>
<tr><td><b>Ask first</b></td><td>The consent text is in the farmer's language, and the phone or a volunteer reads it out. Nothing can be saved without a yes. Using the record to test the method is a separate, optional question.</td></tr>
<tr><td><b>Keep less</b></td><td>Only the depth, the water result, the year, the source, a rough place and the consent are kept. Names, phone numbers, survey numbers and the photo are never stored.</td></tr>
<tr><td><b>Blur the place</b></td><td>Every location is moved to the middle of a 500 metre square before it is saved.</td></tr>
<tr><td><b>Send nothing</b></td><td>No server collects records, and there is no account. The page is blocked from contacting any other website. Volunteers pass records on as a file.</td></tr>
<tr><td><b>Hide small groups</b></td><td>Where there are fewer than 3 records, no results are shown, so one farmer's borewell cannot be picked out.</td></tr>
<tr><td><b>Delete means delete</b></td><td>The farmer gets a code. Giving the code deletes the record, and the deletion travels with the next shared file to other phones.</td></tr></table>
<div class="hold"><p><b>Does blurring the location spoil the advice?</b> I measured it on the real wells. Rounding to a 500 metre square kept ${keep}% of the benefit, so privacy costs very little here.</p>
${bars(
  r.privacy.map((x) => ({
    name: x.km ? (x.km < 1 ? `${x.km * 1000} m square` : `${x.km} km square`) : "Exact spot",
    value: x.better,
    text: p1(x.better) + "%",
    kind: x.km === 0.5 ? "est" : "grey",
  })),
  5,
  "",
)}<p style="font-size:9pt;color:var(--soft)">How much lower the prediction error is than with the state-wide figure, at each level of rounding.</p></div>
<p>India's data protection rules were notified in November 2025, and most duties begin 18 months later, around May 2027 [4]. The pilot could still be running then, so I designed for them now. Before the pilot starts, the consent text also needs the name and contact of the person responsible, and someone to take complaints.</p>

<h2>4. The judges' second question: a village with no bills</h2>
<p>With no bills nearby, the app says <b>"Not enough evidence to advise you yet"</b> and gives no stopping depth. It then does three things.</p>
<ol><li><b>It shows an official figure as background.</b> This comes from Central Ground Water Board reports and is clearly marked as describing the district, not the plot.</li>
<li><b>It tells the volunteer whom to ask first:</b> the owners of the 10 borewells closest to the farmer who wants to drill.</li>
<li><b>It lets each bill count only for what it is worth.</b> The estimate starts at the district figure and moves towards the local records as they come in. Advice starts when there is enough evidence within 1 km, and is marked as early until there is plenty.</li></ol>
<div class="hold"><table><tr><th>Chance of having found water by</th><th class="r">200 ft</th><th class="r">400 ft</th><th class="r">600 ft</th><th class="r">800 ft</th></tr>${[
  "annamayya",
  "kadapa",
  "nandyal",
]
  .map(
    (k) =>
      `<tr><td>${START_FIGURES[k].name}</td>${by(k)
        .map((x) => `<td class="r">${x}</td>`)
        .join("")}</tr>`,
  )
  .join("")}</table>
<p style="font-size:9pt;color:var(--soft)">My calculation from the depth of cracks in Board test wells [2, 3, 5], scaled to the 50% failure rate [1]. It assumes the cracks still hold water, so it is a rough start and not advice. I could not get the Kurnool report.</p></div>
<div class="hold"><p><b>Does this work?</b> I pretended that places with many wells were new, and gave the app only a few records at a time.</p>
<div class="pair"><figure>${coldChart(r.coldStart.points)}<figcaption>Improvement over the public figure as bills come in, on ${n(r.coldStart.wells)} real wells.</figcaption></figure>
<div><p style="margin-top:14px">The <b>10 closest</b> bills cut the error by ${p1(cold(10).closest)}%. It took about 40 bills picked at random to do the same. So collection should start around the farmer who is asking, not across the whole village.</p><p>Simply counting percentages is dangerous with few bills. With 10 random bills, that was <b>${Math.round(-cold(10).plainCount)}% worse</b> than the public figure. The method in the app was never noticeably worse than the public figure, even with one bill.</p></div></div></div>

<h2>5. Does it work? The test on real wells</h2>
<p>No public set of Andhra bills exists. The Maine Geological Survey in the USA does publish well records with the depth at which water was found, and Maine is also hard rock [6]. I used ${n(r.wells)} of them. The settings were chosen using only wells drilled before 2015. Then each of the ${n(r.main.wells)} later wells was predicted using only wells drilled before it. "Water" means at least 10 gallons a minute, about 0.6 litres a second. ${pc(r.success)} of the wells reached that, not far from the one in two reported in Andhra.</p>
<div class="pair hold"><figure><h3>Plots rated better did better</h3>${bars(
  r.sameDepth.flatMap((x) => [
    {
      name: `${x.from} to ${x.to} ft, best`,
      value: x.bestFifth.happened,
      text: pc(x.bestFifth.happened),
    },
    {
      name: `${x.from} to ${x.to} ft, worst`,
      value: x.worstFifth.happened,
      text: pc(x.worstFifth.happened),
      kind: "cmp",
    },
  ]),
  0.4,
  "",
).replaceAll(
  'class="b"',
  'class="b" style="grid-template-columns:138px 1fr 34px"',
)}<figcaption>Share of plots that found water in each stretch: best-rated fifth against worst-rated fifth.</figcaption></figure>
<figure><h3>The chances are honest</h3>${honestChart(r.honest)}<figcaption>When the app says 33%, water was found about 33% of the time.</figcaption></figure></div>
<table><tr><th>My test</th><th>Result</th></tr>
<tr><td>Is it better than the village's usual success rate? This was my month 3 condition.</td><td><b>Yes, by a little.</b> The error was ${p1(r.main.betterThanVillage)}% lower (95% range ${p1(r.main.betterThanVillageRange[0])} to ${p1(r.main.betterThanVillageRange[1])}), and ${p1(r.byEvidence.good.betterThanVillage)}% lower where many records were nearby.</td></tr>
<tr><td>Is it better than one stopping depth for everyone?</td><td><b>Yes.</b> The advice saved ${save(P(150000))} of drilling cost and missed ${miss(P(150000))} of good wells. "Everyone stops at 400 feet" saved ${save(F)} and missed ${miss(F)}.</td></tr>
<tr><td>Do at least 95% of accepted bills have the right depth? This was my month 1 to 2 condition.</td><td><b>Yes, on sample bills.</b> Of ${B.bills}, the reader alone got ${B.firstReadingDepthRight} depths right. The check accepted ${B.accepted}, and all ${B.acceptedDepthRight} were right. The other ${B.leftOut} would go to a person.</td></tr></table>
<p>The saving depends on what a working borewell is worth to the farmer. The figures above use ₹1.5 lakh and the sample drilling rates from my proposal. At ₹2.5 lakh, which is the app's starting value, the advice is slower to say stop: it saved ${save(P(250000))} and missed ${miss(P(250000))}. The farmer chooses this balance. After seeing the first results I raised the number of records needed before any advice is given, to be more careful. The prediction settings were not changed.</p>
<div class="limit"><h3 style="margin-top:0">What these tests do not show</h3><ul>
<li>Maine is not Andhra Pradesh. Its rock, rainfall and drilling habits differ, and its water levels have not fallen in the same way. The test shows the method can work in hard rock, not how well it will work in one village.</li>
<li>The gain over the village's usual rate is real but small. Water in cracked rock changes over short distances.</li>
<li>The sample bills use handwriting-style fonts, not real handwriting. One thin style was read poorly, with only ${B.byStyle.ink.accepted} of ${B.byStyle.ink.bills} accepted.</li></ul></div>

<h2>6. Risks and what I do about them</h2>
<table><tr><th style="width:34%">Risk</th><th>What I do</th></tr>
<tr><td>A farmer loses money after following the advice</td><td>Show the odds and the records behind them, never a promise. No advice to farmers until the pilot passes.</td></tr>
<tr><td>The advice says stop just before water</td><td>Always show the remaining chance below and what it would cost. Publish how often it happened.</td></tr>
<tr><td>Old bills describe water that is gone</td><td>The app asks whether the borewell still gives water. One that has dried up counts as dry. Older records count for less, and the pilot must check how fast they should fade.</td></tr>
<tr><td>A new borewell takes a neighbour's water</td><td>Show the advice of a geologist to keep borewells 500 metres apart [1], and warn where the Board lists a mandal as over-exploited.</td></tr>
<tr><td>False or inflated bills</td><td>The sum check, and government scheme bills kept separate until they pass it.</td></tr>
<tr><td>Safety near the rig</td><td>The app reminds the helper to stay at a safe distance and keep children away.</td></tr></table>

<h2>7. The pilot: one village, with stopping points</h2>
<table><tr><th style="width:16%">When</th><th>What I will do</th><th style="width:36%">I continue only if</th></tr>
<tr><td>Months 1 to 2</td><td>Collect about 50 real bills in one village, starting with the ones closest to farmers who plan to drill. Test the reader on real handwriting.</td><td>At least 95% of accepted bills have the right depth</td></tr>
<tr><td>Month 3</td><td>Hide some bills and predict them from the rest</td><td>It beats the village's usual success rate</td></tr>
<tr><td>Months 4 to 8</td><td>Extend to about 300 bills. Save predictions before about 20 new borewells, without advising anyone. Photograph the rock with a geologist.</td><td>Predictions hold on new borewells, and the rock scanner agrees with the geologist on 80% of photos</td></tr>
<tr><td>Months 9 to 12</td><td>Give advice slips to farmers who ask</td><td>Rock photos improve the estimate. If not, I leave them out.</td></tr></table>
<p>If a stage fails, I will say so, and stop or change the method. To begin, I need a village whose panchayat or farmers' group agrees, two local volunteers, a groundwater geologist, and a few willing drillers.</p>

<div class="hold"><h2>8. What it could be worth</h2>
<p>If advice had avoided 1 in 10 of the 5,000 failures in those two months, 500 families would have kept ₹1 to 1.5 lakh each, or ₹5 to 7.5 crore together. This is my calculation, not a result. The pilot will show what share is realistic. Stopping at the right depth would save more, even when a hole is dry.</p>
<p>Farmers have already paid for this knowledge, one borewell at a time. The app is a way for the next farmer to use it.</p></div>

<h2>Sources</h2><ol class="src">
<li>Deccan Chronicle, "50 per cent of new borewells fail to yield water in Rayalaseema", December 2026. deccanchronicle.com/southern-states/andhra-pradesh/50-per-cent-of-new-borewells-fail-to-yield-water-in-rayalaseema-2014995</li>
<li>Central Ground Water Board, Report on Aquifer Mapping, Y.S.R. Kadapa District, February 2025, pages 14, 28 and 47.</li>
<li>Central Ground Water Board, Report on Aquifer Mapping, Annamayya District, page 13. The figure comes from 28 test wells drilled to at most 200 metres. Page 30 of the same report gives a different summary, so I treat it with care.</li>
<li>SCC Online, "Digital Personal Data Protection Rules, 2025: Key Highlights", 26 December 2025. scconline.com</li>
<li>Central Ground Water Board, Report on Aquifer Mapping, Nandyal District, 2023, pages 15 and 53.</li>
<li>Maine Geological Survey, Water Well Database, downloaded 29 December 2026. maine.gov/dacf/mgs/pubs/digital/well.htm</li></ol>
<div class="hold"><h3>How the water estimate works</h3><p>Each borewell is cut into depth ranges. In each range it either found water, or was dry for the part it drilled. A hole that was dry at 500 feet says nothing about 600 feet. The model starts from the district figure, corrects it with all records within 10 km, asks whether the closest wells did better or worse than that area, and then adjusts each depth range. Closer and newer records count for more. Records from memory count for half.</p>
<h3>Tools used</h3><p>The text reader is the open-source Tesseract engine. The software, the tests, this report and the slides were prepared with the help of Claude, an AI assistant. The idea, the method of checking bills and the pilot plan come from my earlier proposal.</p></div>
</body></html>`;
fs.writeFileSync(at("./report.html"), html);
const b = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--allow-file-access-from-files"],
});
const p = await b.newPage();
await p.goto(at("./report.html").href, { waitUntil: "networkidle0" });
await p.evaluate(() => document.fonts.ready);
await p.pdf({
  path: fileURLToPath(at("../submission/1-Final-Report.pdf")),
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate: `<div style="width:100%;text-align:center;font:8pt Arial;color:#51605C"><span class="pageNumber"></span></div>`,
});
await b.close();
