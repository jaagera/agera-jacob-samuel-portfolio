// A small lexical retrieval demo. All text and scoring stay in the browser.
import { details } from "./content.js";

const stopWords = new Set("a an and are as at by for from in is it of on or the to what with".split(" "));
const passages = Object.values(details).flatMap(entry =>
  entry.sections.map(([heading, body]) => ({
    title: entry.title,
    heading,
    body,
    url: entry.links[0][1]
  }))
);

function words(text) {
  return (text.toLowerCase().match(/[a-z0-9_]+/g) || []).filter(word => !stopWords.has(word));
}

const indexed = passages.map(passage => ({
  passage,
  terms: new Set(words(passage.title + " " + passage.heading + " " + passage.body))
}));

export function retrieve(query) {
  const terms = [...new Set(words(query))];
  const weights = new Map(terms.map(term => {
    const frequency = indexed.filter(doc => doc.terms.has(term)).length;
    return [term, 1 + Math.log((indexed.length + 1) / (frequency + 1))];
  }));
  let bestScore = 0;
  let best = null;
  for (const doc of indexed) {
    const matched = terms.filter(term => doc.terms.has(term));
    const score = matched.reduce((sum, term) => sum + weights.get(term), 0) / Math.sqrt(doc.terms.size);
    if (score > bestScore) {
      bestScore = score;
      best = { passage: doc.passage, matched };
    }
  }
  return best;
}

export function initRetrieval() {
  const form = document.querySelector("#lab-form");
  const query = document.querySelector("#lab-query");
  const results = document.querySelector("#lab-results");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const result = retrieve(query.value);
    if (!result) {
      results.textContent = "No matching passage. Try a specific term such as ticket, inventory, or JSON.";
      return;
    }
    const title = document.createElement("strong");
    title.textContent = result.passage.title + " / " + result.passage.heading;
    const body = document.createElement("p");
    for (const token of result.passage.body.split(/([a-z0-9_]+)/i)) {
      if (result.matched.includes(token.toLowerCase())) {
        const mark = document.createElement("mark");
        mark.textContent = token;
        body.append(mark);
      } else {
        body.append(token);
      }
    }
    const explanation = document.createElement("p");
    explanation.textContent = "Matched terms: " + result.matched.join(", ");
    const link = document.createElement("a");
    link.href = result.passage.url;
    link.className = "quiet-link";
    link.textContent = "Read source ↗";
    results.replaceChildren(title, body, explanation, link);
  });
}
