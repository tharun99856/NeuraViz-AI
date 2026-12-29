// Builds the slides. Test figures come from app/data/results.json. Charts are native and editable.
const fs = require("fs");
const path = require("path");
const pptx = require("pptxgenjs");
const SK = process.env.PPTX_TOOLS; // folder that holds scripts/apply_theme.js
if (!SK) {
  throw new Error("Set PPTX_TOOLS to the folder that holds scripts/apply_theme.js");
}

const { applyTheme } = require(SK + "/scripts/apply_theme.js");
const r = JSON.parse(fs.readFileSync(path.join(__dirname, "../app/data/results.json")));
const n = (x) => x.toLocaleString("en-IN");
const p1 = (x) => x.toFixed(1);
const pc = (x) => Math.round(100 * x) + "%";
const P = r.policy.find((x) => x.value === 150000);
const Q = r.policy.find((x) => x.value === 250000);
const F = r.fixedStop.find((x) => x.fixed === 400);
const save = (x) => p1(100 * (1 - x.spentAdvice / x.spent)) + "%";
const miss = (x) => p1((100 * x.wetMissed) / x.wet) + "%";
const d = r.sameDepth[0];
const cold = (b) => r.coldStart.points.find((x) => x.bills === b);
const keep = Math.round((100 * r.privacy.find((x) => x.km === 0.5).better) / r.privacy[0].better);
const THEME = {
  name: "Borewell",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "17211F",
    lt1: "FFFFFF",
    dk2: "8A3A1C",
    lt2: "E9EEEC",
    accent1: "0B6FB8",
    accent2: "B4512A",
    accent3: "7D8B87",
    accent4: "0F6B45",
    accent5: "A3201A",
    accent6: "51605C",
    hlink: "FFFFFF",
    folHlink: "FFFFFF",
  },
};
const pres = new pptx();
pres.layout = "LAYOUT_WIDE";
pres.title = "Learning from Dry Borewells";
pres.author = "Tharun Rathod";
pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };
const C = pres.SchemeColor;
const X = 0.7;
const W = 11.93;
const shot = (f) => path.join(__dirname, "../research/shots", f + ".png");
const ph = (name, type, o) => ({
  placeholder: { options: { name, type, margin: 0, ...o }, text: "" },
});
pres.defineSlideMaster({
  title: "OPEN",
  background: { color: C.text2 },
  objects: [
    ph("title", "title", {
      x: X,
      y: 2.1,
      w: 10.5,
      h: 1.5,
      fontSize: 60,
      bold: true,
      color: C.background1,
      align: "left",
      valign: "bottom",
    }),
    ph("sub", "body", {
      x: X,
      y: 3.85,
      w: 9.5,
      h: 1.6,
      fontSize: 24,
      color: C.background1,
      align: "left",
      valign: "top",
    }),
  ],
});
pres.defineSlideMaster({
  title: "PAGE",
  background: { color: C.background1 },
  objects: [
    ph("title", "title", {
      x: X,
      y: 0.5,
      w: W,
      h: 1.0,
      fontSize: 36,
      bold: true,
      color: C.text1,
      align: "left",
      valign: "middle",
    }),
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.5, h: 0.3, fontSize: 11, color: C.accent6 },
});
const page = (title, notes, section) => {
  const s = pres.addSlide({ masterName: "PAGE", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  s.addNotes(notes);
  return s;
};

const txt = (s, t, o) =>
  s.addText(t, { isTextBox: true, margin: 0, fontSize: 18, color: C.text1, valign: "top", ...o });
// Links are white in the theme because they only appear on the two brown slides.
const APP = "https://tharun99856.github.io/NeuraViz-AI/";
const VIDEO = "https://youtu.be/0qtyMa719s4";
const appLink = (s) =>
  txt(
    s,
    [
      { text: "Try the app:  ", options: { bold: true, color: C.background1 } },
      { text: APP, options: { hyperlink: { url: APP, tooltip: "Open the app" }, breakLine: true } },
      { text: "Watch the demo:  ", options: { bold: true, color: C.background1 } },
      { text: VIDEO, options: { hyperlink: { url: VIDEO, tooltip: "Watch the demo video" } } },
    ],
    { x: X, y: 5.75, w: 10.5, h: 0.9, fontSize: 22, color: C.background1, objectName: "App link" },
  );
const foot = (s, t) => txt(s, t, { x: X, y: 6.92, w: 11, h: 0.32, fontSize: 12, color: C.accent6 });
const box = (s, x, y, w, h, color = C.background2) =>
  s.addShape(pres.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color },
    line: { type: "none" },
    objectName: "Panel",
  });
const img = (s, f, x, y, w, alt) => {
  const b = fs.readFileSync(shot(f));
  const iw = b.readUInt32BE(16);
  const ih = b.readUInt32BE(20);
  s.addImage({ path: shot(f), x, y, w, h: (w * ih) / iw, altText: alt, objectName: alt });
  return y + (w * ih) / iw;
};

const ax = {
  catAxisLabelFontFace: "+mn-lt",
  valAxisLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 14,
  valAxisLabelFontSize: 12,
  catAxisLabelColor: C.text1,
  valAxisLabelColor: C.accent6,
  dataLabelFontFace: "+mn-lt",
  legendFontFace: "+mn-lt",
  dataLabelFontSize: 14,
  dataLabelColor: C.text1,
  legendFontSize: 14,
  legendColor: C.text1,
  valGridLine: { color: "DCE3E0", size: 0.75 },
  catGridLine: { style: "none" },
};

pres.addSection({ title: "Problem and idea" });
let s = pres.addSlide({ masterName: "OPEN", sectionTitle: "Problem and idea" });
s.addText("Learning from Dry Borewells", { placeholder: "title" });
s.addText(
  "Using AI and old drilling bills to help a farmer decide where to stop, before the money is lost\n\nTharun Rathod  |  NeuraViz AI Challenge 2026-27",
  { placeholder: "sub" },
);
appLink(s);
s.addNotes(
  "Every dry borewell teaches something, but the lesson goes into a drawer with the bill. This project puts those lessons to work for the next farmer.",
);

s = page(
  "Half the new borewells fail, and nobody records why",
  "The figures are from the Deccan Chronicle, December 2026, quoting groundwater department estimates for Kurnool, Nandyal, Kadapa and Annamayya. The driller is paid by the foot, so has no reason to say stop. The dry holes are not recorded anywhere.",
  "Problem and idea",
);
[
  ["5,000+", "of about 10,000 new borewells failed in four Andhra districts, in two months"],
  ["₹150 crore", "spent by farmers on drilling in those two months"],
  ["800 ft", "average depth in Kurnool district. In Kadapa it is 850 ft"],
].forEach(([a, b], i) => {
  const x = X + i * 4.1;
  box(s, x, 1.9, 3.73, 2.7);
  txt(s, a, {
    x: x + 0.3,
    y: 2.15,
    w: 3.2,
    h: 0.95,
    fontSize: 48,
    bold: true,
    color: C.text2,
    valign: "middle",
  });
  txt(s, b, { x: x + 0.3, y: 3.2, w: 3.15, h: 1.2 });
});
txt(
  s,
  "Yet in government tests in Kadapa, about 80% of water-bearing cracks were within 330 feet. In Annamayya, next door, many were far deeper. The right depth has to be learnt locally.",
  { x: X, y: 5.1, w: 11.2, h: 1.2, fontSize: 22 },
);
foot(
  s,
  "Sources: Deccan Chronicle, December 2026. Central Ground Water Board reports for Kadapa and Annamayya.",
);

s = page(
  "The app helps at three moments",
  "Before drilling, the farmer gets a stopping depth to agree with the driller. During drilling, it says continue or stop and why. After drilling, the result is saved, wet or dry, so the next farmer gets better advice.",
  "Problem and idea",
);
[
  [
    "1",
    "Before",
    "Reads old bills nearby and gives the chance of water at each depth, with a depth to stop at",
  ],
  ["2", "During", "Says continue or stop as each drill rod goes down, and gives the reason"],
  ["3", "After", "Saves the result, wet or dry, so the next farmer gets better advice"],
].forEach(([k, a, b], i) => {
  const x = X + i * 4.1;
  box(s, x, 1.9, 3.73, 3.5);
  s.addText(k, {
    shape: pres.ShapeType.ellipse,
    x: x + 0.3,
    y: 2.2,
    w: 0.75,
    h: 0.75,
    margin: 0,
    fill: { color: C.accent1 },
    color: C.background1,
    bold: true,
    fontSize: 24,
    align: "center",
    valign: "middle",
    objectName: "Step " + k,
  });
  txt(s, a, { x: x + 0.3, y: 3.15, w: 3.1, h: 0.5, fontSize: 28, bold: true });
  txt(s, b, { x: x + 0.3, y: 3.75, w: 3.15, h: 1.5 });
});
txt(
  s,
  "It runs entirely on a phone, in English and Telugu, with no account. Nothing is sent to a server.",
  { x: X, y: 5.85, w: 11.5, h: 0.5, fontSize: 22 },
);

pres.addSection({ title: "What I built" });
s = page(
  "Before drilling, the farmer sees the evidence",
  "Each line is one borewell drawn to its real depth. Blue is where water was found. None of the 8 borewells that went past 600 feet found water there, and going to 800 would cost 39,000 rupees more. This is a sample village with made-up records, the same as in my proposal.",
  "What I built",
);
img(
  s,
  "ground",
  X,
  1.75,
  7.4,
  "Cut-through of the ground with 23 borewells and a stop line at 600 feet",
);
txt(s, "Plan to stop at 600 feet", {
  x: 8.5,
  y: 1.75,
  w: 4.2,
  h: 0.7,
  fontSize: 28,
  bold: true,
  color: C.accent5,
});
txt(
  s,
  [
    { text: "11 of 23 nearby borewells found water", options: { breakLine: true } },
    {
      text: "8 went deeper than 600 feet and none found water there",
      options: { breakLine: true },
    },
    { text: "Going on to 800 feet would cost ₹39,000 more", options: { breakLine: true } },
    { text: "Always shown as a chance, never a promise" },
  ].map((q) => ({ ...q, options: { ...q.options, bullet: true, paraSpaceAfter: 10 } })),
  { x: 8.5, y: 2.65, w: 4.13, h: 3.2 },
);
foot(s, "Sample village. All records shown are made up.");

s = page(
  "The app does not trust its own reading of a bill",
  `The AI reads the photo on the phone. Then the bill is worked out again from the depth and rates. 420 feet gives 55,000, which matches. 620 feet gives 84,900, which does not, so it is refused. On ${r.bills.bills} sample bills the reader alone got ${r.bills.firstReadingDepthRight} depths right. The check accepted ${r.bills.accepted}, and every one was right. These are handwriting-style fonts, not real handwriting.`,
  "What I built",
);
img(s, "check-good", X, 1.75, 3.55, "Bill of 420 feet whose totals match");
img(s, "check-bad", 4.6, 1.75, 3.55, "Bill of 620 feet whose totals differ by 29,900 rupees");
txt(s, `${r.bills.acceptedDepthRight} of ${r.bills.accepted}`, {
  x: 8.8,
  y: 1.75,
  w: 3.9,
  h: 0.9,
  fontSize: 48,
  bold: true,
  color: C.accent1,
  valign: "middle",
});
txt(s, "accepted sample bills had the right depth", { x: 8.8, y: 2.7, w: 3.8, h: 0.8 });
txt(s, `${r.bills.firstReadingDepthRight} of ${r.bills.bills}`, {
  x: 8.8,
  y: 3.75,
  w: 3.9,
  h: 0.9,
  fontSize: 48,
  bold: true,
  color: C.accent6,
  valign: "middle",
});
txt(s, "were right without the check", { x: 8.8, y: 4.7, w: 3.8, h: 0.5 });
foot(
  s,
  `${r.bills.leftOut} bills were left for a person to correct. Not yet tested on real handwriting or Indian scripts.`,
);

pres.addSection({ title: "Does it work" });
s = page(
  "On real wells, plots rated better really did better",
  `There is no public set of Andhra bills. So I tested the same program on ${n(r.wells)} real hard-rock wells from the Maine Geological Survey in the USA. Each of the ${n(r.main.wells)} wells drilled from 2015 on was predicted using only wells drilled before it. This chart compares the best-rated fifth of plots with the worst-rated fifth at the same depth.`,
  "Does it work",
);
s.addChart(
  pres.charts.BAR,
  ["bestFifth", "worstFifth"].map((k, i) => ({
    name: i ? "Plots rated worst" : "Plots rated best",
    labels: r.sameDepth.map((x) => `${x.from} to ${x.to} ft`),
    values: r.sameDepth.map((x) => x[k].happened),
  })),
  {
    x: X - 0.1,
    y: 1.7,
    w: 7.5,
    h: 4.9,
    ...ax,
    barDir: "col",
    barGapWidthPct: 60,
    chartColors: [C.accent1, C.accent2],
    showValue: true,
    dataLabelFormatCode: "0%",
    dataLabelPosition: "outEnd",
    valAxisLabelFormatCode: "0%",
    valAxisMinVal: 0,
    valAxisMaxVal: 0.5,
    valAxisMajorUnit: 0.1,
    showLegend: true,
    legendPos: "t",
    showTitle: false,
    altText: "Share of plots that found water at three depths, best-rated against worst-rated",
  },
);
txt(s, `${pc(d.bestFifth.happened)} against ${pc(d.worstFifth.happened)}`, {
  x: 8.3,
  y: 1.8,
  w: 4.4,
  h: 0.9,
  fontSize: 40,
  bold: true,
  color: C.accent1,
  valign: "middle",
});
txt(s, "found water between 100 and 200 feet, in plots rated best and worst", {
  x: 8.3,
  y: 2.75,
  w: 4.3,
  h: 0.9,
});
txt(
  s,
  [
    {
      text: `Error ${p1(r.main.betterThanVillage)}% lower than the area's usual rate: a real but small gain`,
      options: { breakLine: true },
    },
    {
      text: `Saved ${save(P)} of drilling cost and missed ${miss(P)} of good wells`,
      options: { breakLine: true },
    },
    { text: `"Everyone stops at 400 feet" saved ${save(F)} and missed ${miss(F)}` },
  ].map((q) => ({ ...q, options: { ...q.options, bullet: true, paraSpaceAfter: 10 } })),
  { x: 8.3, y: 4.0, w: 4.33, h: 2.6 },
);
foot(
  s,
  `${n(r.main.wells)} wells, Maine Geological Survey. Cost figures use my sample rates and value a working borewell at ₹1.5 lakh. At ₹2.5 lakh, the app's starting value: saved ${save(Q)}, missed ${miss(Q)}.`,
);

pres.addSection({ title: "Judges' feedback" });
s = page(
  "Your question 1: how is farmers' privacy protected?",
  `The strategy is to hold as little as possible. I also measured what privacy costs: rounding every location to a 500 metre square kept ${keep}% of the benefit on the real wells. India's data protection rules start applying in full around May 2027, so the pilot is designed for them now.`,
  "Judges' feedback",
);
[
  ["Ask first", "Nothing is saved without a yes, in the farmer's language"],
  ["Keep less", "No names, phone numbers, survey numbers or photos"],
  ["Blur the place", "Locations are rounded to a 500 m square"],
  ["Send nothing", "No server collects records. The page cannot contact other sites"],
  ["Hide small groups", "No results shown for fewer than 3 records"],
  ["Delete means delete", "The farmer's code removes the record, on other phones too"],
].forEach(([a, b], i) => {
  const x = X + (i % 2) * 3.95;
  const y = 1.75 + Math.floor(i / 2) * 1.68;
  box(s, x, y, 3.75, 1.5);
  txt(s, a, { x: x + 0.22, y: y + 0.15, w: 3.35, h: 0.4, fontSize: 20, bold: true });
  txt(s, b, { x: x + 0.22, y: y + 0.58, w: 3.35, h: 0.8, fontSize: 16 });
});
txt(s, keep + "%", {
  x: 9,
  y: 2.0,
  w: 3.6,
  h: 1.4,
  fontSize: 80,
  bold: true,
  color: C.accent1,
  valign: "middle",
});
txt(s, "of the benefit was kept after blurring every location, measured on real wells", {
  x: 9,
  y: 3.55,
  w: 3.55,
  h: 1.3,
  fontSize: 20,
});

s = page(
  "Your question 2: what if a village has no bills?",
  `With no bills the app refuses to advise. It shows the official district figure as background only, and tells the volunteer whom to ask first. On the real wells, the 10 closest bills helped as much as about 40 random ones. Simply counting percentages from 10 random bills was ${Math.round(-cold(10).plainCount)}% worse than the public figure, so the app never does that.`,
  "Judges' feedback",
);
s.addChart(
  pres.charts.SCATTER,
  [
    { name: "Bills", values: r.coldStart.points.map((x) => x.bills) },
    {
      name: "Closest bills first",
      values: r.coldStart.points.map((x) => Math.max(0, x.closest) / 100),
    },
    { name: "Random bills", values: r.coldStart.points.map((x) => Math.max(0, x.model) / 100) },
  ],
  {
    x: X - 0.1,
    y: 1.7,
    w: 7,
    h: 4.9,
    ...ax,
    catAxisLabelFontSize: 12,
    catAxisLabelColor: C.accent6,
    chartColors: [C.accent1, C.accent2],
    lineSize: 2.5,
    lineDataSymbolSize: 8,
    lineDataSymbol: "circle",
    showLegend: true,
    legendPos: "t",
    valAxisLabelFormatCode: "0.0%",
    valAxisMinVal: 0,
    valAxisMaxVal: 0.025,
    valAxisMajorUnit: 0.005,
    catAxisMinVal: 0,
    catAxisMaxVal: 50,
    showCatAxisTitle: true,
    catAxisTitle: "Bills collected",
    catAxisTitleFontSize: 14,
    catAxisTitleFontFace: "+mn-lt",
    showValAxisTitle: true,
    valAxisTitle: "Better than the public figure",
    valAxisTitleFontSize: 14,
    valAxisTitleFontFace: "+mn-lt",
    altText: "Improvement as bills are collected, closest first against random",
  },
);
[
  ["Say so", 'The app shows "Not enough evidence" and gives no stopping depth'],
  ["Start from official data", "Government figures for the district, marked as background"],
  ["Ask the closest 10 first", "They helped as much as about 40 random bills"],
].forEach(([a, b], i) => {
  const y = 1.8 + i * 1.6;
  s.addText(String(i + 1), {
    shape: pres.ShapeType.ellipse,
    x: 7.95,
    y,
    w: 0.55,
    h: 0.55,
    margin: 0,
    fill: { color: C.accent1 },
    color: C.background1,
    bold: true,
    fontSize: 18,
    align: "center",
    valign: "middle",
    objectName: "Step " + (i + 1),
  });
  txt(s, a, { x: 8.7, y: y + 0.04, w: 3.95, h: 0.45, fontSize: 22, bold: true });
  txt(s, b, { x: 8.7, y: y + 0.52, w: 3.9, h: 0.8 });
});
foot(s, `Tested on ${n(r.coldStart.wells)} real wells, treated as if each place were new.`);

pres.addSection({ title: "Next" });
s = page(
  "What is not proven yet",
  "I want to be plain about this. Maine is not Andhra. The tests show the method can work in hard rock. They do not show how well it will work in one village. No farmer should rely on the app before the pilot passes.",
  "Next",
);
s.addTable(
  [
    ["Question", "Today", "What settles it"].map((t) => ({
      text: t,
      options: { bold: true, color: C.accent6, fontSize: 16 },
    })),
    [
      "Does it work in Andhra rock?",
      "Tested only on wells in the USA",
      "Hiding and predicting real bills in one village",
    ],
    [
      "Can it read real handwriting?",
      "Tested on 200 sample bills in English",
      "50 real bills, compared by hand",
    ],
    [
      "Do rock photos help?",
      "Only brown colour is measured",
      "About 1,000 photos labelled by a geologist",
    ],
    [
      "Do old bills still hold?",
      "Dried-up borewells count as dry",
      "Checking how fast old records should fade",
    ],
  ].map((q, i) => (i ? q.map((t, j) => ({ text: t, options: { bold: !j } })) : q)),
  {
    x: X,
    y: 1.75,
    w: W,
    colW: [3.9, 3.9, 4.13],
    rowH: [0.5, 0.85, 0.85, 0.85, 0.85],
    fontSize: 18,
    color: C.text1,
    valign: "middle",
    margin: [0.05, 0.15, 0.05, 0],
    border: { type: "none" },
    objectName: "Open questions",
  },
);
[2.25, 3.1, 3.95, 4.8, 5.65].forEach((y) =>
  s.addShape(pres.ShapeType.line, {
    x: X,
    y,
    w: W,
    h: 0,
    line: { color: C.accent3, width: 0.75, transparency: 50 },
    objectName: "Row line",
  }),
);
txt(s, "No farmer should rely on the app until the pilot passes.", {
  x: X,
  y: 6.0,
  w: W,
  h: 0.5,
  fontSize: 22,
  bold: true,
  color: C.accent5,
});

s = page(
  "One village, one year, and clear stopping points",
  "Each stage has a condition set in advance. If a stage fails I will say so, and stop or change the method. To begin I need a village that agrees, two volunteers, a groundwater geologist and a few willing drillers.",
  "Next",
);
[
  ["Months 1 to 2", "Collect 50 real bills", "95% of accepted bills have the right depth"],
  ["Month 3", "Hide some bills and predict them", "Beats the village's usual rate"],
  [
    "Months 4 to 8",
    "300 bills. Predict 20 new borewells, without advising",
    "Predictions hold on new borewells",
  ],
  [
    "Months 9 to 12",
    "Advice slips for farmers who ask",
    "Rock photos improve the estimate, or they are left out",
  ],
].forEach(([a, b, c], i) => {
  const x = X + i * 3.04;
  box(s, x, 1.9, 2.81, 3.7);
  txt(s, a, { x: x + 0.22, y: 2.1, w: 2.45, h: 0.45, fontSize: 20, bold: true, color: C.text2 });
  txt(s, b, { x: x + 0.22, y: 2.65, w: 2.4, h: 1.2 });
  txt(s, "Go on only if", { x: x + 0.22, y: 3.95, w: 2.4, h: 0.3, fontSize: 14, color: C.accent6 });
  txt(s, c, { x: x + 0.22, y: 4.27, w: 2.4, h: 1.2, bold: true });
});
txt(
  s,
  "To begin: a village that agrees, two volunteers, a groundwater geologist and a few willing drillers.",
  { x: X, y: 6.0, w: W, h: 0.5, fontSize: 20 },
);

s = pres.addSlide({ masterName: "OPEN", sectionTitle: "Next" });
s.addText("Farmers have already paid for this knowledge", { placeholder: "title" });
s.addText(
  "One borewell at a time. This app is a way for the next farmer to use it.\n\nTharun Rathod",
  { placeholder: "sub" },
);
appLink(s);
s.addNotes(
  "If advice had avoided 1 in 10 of those 5,000 failures, 500 families would have kept 1 to 1.5 lakh rupees each. That is a calculation, not a result. The pilot will show what is realistic. Thank you.",
);
(async () => {
  const f = path.join(__dirname, "../submission/2-Presentation.pptx");
  await pres.writeFile({ fileName: f });
  await applyTheme(f, THEME);
  console.log("slides written");
})();
