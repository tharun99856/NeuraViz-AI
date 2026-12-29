// The "Test results" screen. Every figure comes from data/results.json.
import { bars, coldChart, honestChart } from "./charts.js";

export function resultsPage(results) {
  const oneDecimal = (x) => x.toFixed(1);
  const percent = (x) => Math.round(x * 100) + "%";
  const shallow = results.sameDepth[0];
  const ourAdvice = results.policy.find((x) => x.value === 150000);
  const fixedDepth = results.fixedStop.find((x) => x.fixed === 400);
  const saved = (x) => oneDecimal(100 * (1 - x.spentAdvice / x.spent)) + "%";
  const missed = (x) => oneDecimal((100 * x.wetMissed) / x.wet) + "%";
  const tenBills = results.coldStart.points.find((x) => x.bills === 10);
  const rounded = results.privacy.find((x) => x.km === 0.5);
  const exact = results.privacy[0];
  return `<div class="proof" lang="en"><div class="lead"><h1>Does learning from nearby borewells work?</h1>
      <p>There is no public set of Andhra borewell bills to test on. So the same program was tested on ${results.wells.toLocaleString("en-IN")} real hard-rock wells recorded by the Maine Geological Survey in the USA. Each of the ${results.main.wells.toLocaleString("en-IN")} wells drilled from 2015 on was predicted using only wells drilled before it.</p>
      <p class="warn"><b>Maine is not Andhra Pradesh.</b> This shows the method can work in hard rock. It does not show how well it will do in your village. The village pilot has to show that.</p></div>
      <section class="card"><h2>Plots rated better really did better</h2><p>Between ${shallow.from} and ${shallow.to} feet, water was found in ${percent(shallow.bestFifth.happened)} of the plots rated best and ${percent(shallow.worstFifth.happened)} of the plots rated worst.</p>
        ${bars(
          results.sameDepth.flatMap((x) => [
            {
              name: `${x.from} to ${x.to} ft, best`,
              value: x.bestFifth.happened,
              text: percent(x.bestFifth.happened),
            },
            {
              name: `${x.from} to ${x.to} ft, worst`,
              value: x.worstFifth.happened,
              text: percent(x.worstFifth.happened),
              kind: "cmp",
            },
          ]),
          0.4,
          "Share of plots that found water, best-rated fifth against worst-rated fifth",
        )}
        <p class="help">Best and worst fifth of plots at the same depth. Water means 10 gallons a minute or more, about 0.6 litres a second.</p></section>
      <section class="card"><h2>The chances are honest</h2><p>When the model gave a low chance, water was rare. When it gave a higher chance, water was found about that often.</p>${honestChart(results.honest)}</section>
      <section class="card"><h2>It beats the village's usual success rate, by a little</h2><p>Prediction error was ${oneDecimal(results.main.betterThanVillage)}% lower than using the area's usual rate (95% range ${oneDecimal(results.main.betterThanVillageRange[0])} to ${oneDecimal(results.main.betterThanVillageRange[1])}). With plenty of nearby records it was ${oneDecimal(results.byEvidence.good.betterThanVillage)}% lower.</p>
        ${bars(
          [
            ["Few records nearby", "none"],
            ["Some records nearby", "some"],
            ["Plenty nearby", "good"],
          ].map(([name, k]) => ({
            name,
            value: results.byEvidence[k].betterThanVillage,
            text: oneDecimal(results.byEvidence[k].betterThanVillage) + "%",
          })),
          4.5,
          "Improvement over the area's usual rate, by how many records are nearby",
        )}
        <p class="help">Water in cracked rock changes over short distances, so this gain is real but small.</p></section>
      <section class="card"><h2>Better than one stopping depth for everyone</h2><table><thead><tr><th>Rule</th><th class="r">Drilling money saved</th><th class="r">Good wells missed</th></tr></thead><tbody><tr><td>This advice</td><td class="r">${saved(ourAdvice)}</td><td class="r">${missed(ourAdvice)}</td></tr><tr><td>Everyone stops at 400 feet</td><td class="r">${saved(fixedDepth)}</td><td class="r">${missed(fixedDepth)}</td></tr></tbody></table>
        <p class="help">Uses the sample drilling rates, with a working borewell valued at ₹1.5 lakh. At ₹2.5 lakh the advice is more cautious about stopping: it saves ${saved(results.policy.find((x) => x.value === 250000))} and misses ${missed(results.policy.find((x) => x.value === 250000))}. Covers ${ourAdvice.n.toLocaleString("en-IN")} wells with enough records nearby.</p></section>
      <section class="card"><h2>Starting in a new village</h2><p>Asking for the closest bills first pays off fastest. The 10 closest bills helped as much as about 40 picked at random.</p>${coldChart(results.coldStart.points)}
        <p class="help">Improvement over the public figure. Simply counting percentages from 10 random bills was ${Math.round(-tenBills.plainCount)}% worse than the public figure, which is why this app never does that.</p></section>
      <section class="card"><h2>Privacy costs very little</h2><p>Rounding every location to a 500 m square kept ${Math.round((100 * rounded.better) / exact.better)}% of the benefit.</p>
        ${bars(
          results.privacy.map((x) => ({
            name: x.km
              ? x.km < 1
                ? `${x.km * 1000} m square`
                : `${x.km} km square`
              : "Exact spot",
            value: x.better,
            text: oneDecimal(x.better) + "%",
            kind: x.km === 0.5 ? "est" : "grey",
          })),
          5,
          "Improvement over the state-wide figure at each level of rounding",
        )}<p class="help">Improvement over the state-wide figure.</p></section>
      <section class="card"><h2>The bill check catches misreadings</h2><p>On ${results.bills.bills} sample bills, the reader alone got the depth right ${results.bills.firstReadingDepthRight} times. It accepted ${results.bills.accepted} bills after working them out again, and all ${results.bills.acceptedDepthRight} had the right depth.</p>
        <p class="help">These bills use handwriting-style fonts, not real handwriting. Real Telugu, Kannada or Tamil handwriting has not been tested, and this reader handles English letters and numbers only.</p></section>
      <section class="card"><h2>Not built or not proven yet</h2><ul><li>Naming rock types from photos needs about 1,000 photos labelled by a geologist. For now the app only measures brown colour.</li><li>Listening to the rig, the satellite check and the voice interview.</li><li>Any result from a real village in Andhra Pradesh.</li></ul></section>
      <p class="help">Well data: Maine Geological Survey, Water Well Database, downloaded 29 December 2026. District figures: Central Ground Water Board aquifer mapping reports.</p></div>`;
}
