import { details, projectKeys } from "./content.js";
import { initRetrieval } from "./retrieval.js";

const select = selector => document.querySelector(selector);

function initNavigation() {
  const nav = select("#main-nav");
  const toggle = select(".menu-toggle");
  const links = [...nav.querySelectorAll("a")];
  const sections = [...document.querySelectorAll("main > section")];
  const related = { skills: "about", journey: "about", "case-studies": "projects", github: "projects" };
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }
  toggle.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    setMenu(open);
    if (open) links[0].focus();
  });
  nav.addEventListener("focusout", event => {
    if (!nav.contains(event.relatedTarget) && event.relatedTarget !== toggle) setMenu(false);
  });
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    setMenu(false);
    if (toggle.offsetWidth) {
      const destination = select(link.hash);
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) setMenu(false);
  });
  matchMedia("(min-width: 760px)").addEventListener("change", () => setMenu(false));

  let scheduled = false;
  function updateActive() {
    const offset = select(".site-header").offsetHeight + Math.min(160, innerHeight * 0.18);
    const current = sections.filter(section => section.getBoundingClientRect().top <= offset).at(-1) || sections[0];
    const hash = "#" + (related[current.id] || current.id);
    for (const link of links) {
      const active = link.hash === hash;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    scheduled = false;
  }
  window.addEventListener("scroll", () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateActive);
    }
  }, { passive: true });
  updateActive();
}

function initFigure() {
  const button = select("#toggle-view");
  const img = select("#core-image");
  button.addEventListener("click", () => {
    const assemble = button.getAttribute("aria-pressed") === "false";
    const view = assemble ? "assembled" : "exploded";
    img.src = "./assets/images/compute-" + view + ".webp";
    img.alt = assemble
      ? "Isometric processor with its die and interconnect seated on the circuit board."
      : "Exploded processor diagram showing the compute die, interconnect, and substrate.";
    select("#figure-view").textContent = assemble ? "Assembled view" : "Exploded view";
    button.setAttribute("aria-pressed", String(assemble));
    button.setAttribute("aria-label", assemble ? "Separate processor layers" : "Assemble processor layers");
    button.querySelector("span").textContent = assemble ? "Separate" : "Assemble";
  });
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function initDialogs() {
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
        dialog.close();
      }
    });
  }
}

function initProjectViews() {
  const detailDialog = select("#detail-dialog");
  for (const link of document.querySelectorAll("a[data-detail]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", detailDialog.id);
    if (link.classList.contains("detail-link")) {
      const action = link.firstChild.textContent.trim();
      link.setAttribute("aria-label", action + " – " + details[link.dataset.detail].title);
    }
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-detail]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const entry = details[link.dataset.detail];
    if (!entry) return;
    event.preventDefault();
    const title = element("h2", entry.title);
    title.id = "detail-title";
    const context = [entry.category, entry.status].filter(Boolean).join(" / ");
    const content = select("#detail-content");
    content.replaceChildren(element("p", context, "project-category"), title, element("p", entry.summary));
    if (entry.stack) {
      const tags = document.createElement("ul");
      tags.className = "tags";
      tags.append(...entry.stack.map(item => element("li", item)));
      content.append(tags);
    }
    const sections = document.createElement("dl");
    for (const [heading, body] of entry.sections) sections.append(element("dt", heading), element("dd", body));
    const sources = document.createElement("div");
    sources.className = "source-links";
    for (const [label, url] of entry.links) {
      const source = element("a", label + " ↗", "text-link");
      source.href = url;
      sources.append(source);
    }
    content.append(sections);
    if (entry.code) {
      const example = document.createElement("pre");
      example.append(element("code", entry.code));
      content.append(example);
    }
    content.append(sources);
    detailDialog.showModal();
    detailDialog.scrollTop = 0;
  });

  const index = select("#index-dialog");
  const filter = select("#project-filter");
  function renderIndex() {
    const matches = projectKeys.filter(key => filter.value === "all" || details[key].category === filter.value);
    const rows = matches.map(key => {
      const entry = details[key];
      const name = element("span", entry.title);
      name.append(element("small", entry.category + " / " + entry.status));
      const link = document.createElement("a");
      link.href = entry.links[0][1];
      link.dataset.detail = key;
      link.setAttribute("aria-haspopup", "dialog");
      link.setAttribute("aria-controls", detailDialog.id);
      link.append(name, element("span", "→"));
      return link;
    });
    select("#index-results").replaceChildren(...rows);
    select("#index-status").textContent = matches.length + (matches.length === 1 ? " project" : " projects");
  }
  select("#open-index").addEventListener("click", () => {
    filter.value = "all";
    renderIndex();
    index.showModal();
  });
  filter.addEventListener("change", renderIndex);
}

function initTerminal() {
  const dialog = select("#terminal-dialog");
  const input = select("#terminal-input");
  const output = select("#terminal-output");
  const history = [];
  let cursor = 0;
  const commands = {
    help: "about       Meet the engineer\nskills      Explore the toolkit\nprojects    List project sources\nexperience  Learning and collaboration\ngithub      Open GitHub\ncontact     Contact details\nclear       Clear this session",
    about: "Agera Jacob Samuel is an upcoming Software & AI Engineer developing his skills at LEARN2EARN. His interests include Python, backend systems, and artificial intelligence.",
    skills: "Project practice: Python, JSON persistence, unittest, Git, GitHub.\nExploring: backend APIs, databases, system design, and LLM applications.",
    projects: "Project sources",
    experience: "LEARN2EARN · Advanced beginner\nCampusFlow Pro · Team project with Akpen Sesugh Cyprian. Jacob contributed SLA cycles, storage, and CLI integration.\nIndependent practice · Expense tracking, state-driven games, and API requests.",
    github: "GitHub profile",
    contact: "Contact Agera Jacob Samuel"
  };
  function appendLink(row, name, url) {
    row.append("\n");
    const link = element("a", name);
    link.href = url;
    row.append(link);
  }
  function run(raw) {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    input.value = "";
    history.push(raw.trim());
    if (history.length > 60) history.shift();
    cursor = history.length;
    if (command === "clear") {
      output.replaceChildren();
      history.length = 0;
      cursor = 0;
      input.focus();
      return;
    }
    const group = document.createElement("div");
    group.append(element("b", "$ " + raw.trim()));
    const known = Object.hasOwn(commands, command);
    const result = element("p", known ? commands[command] : "Unknown command. Type help to see the available commands.");
    if (command === "projects") {
      for (const key of projectKeys) appendLink(result, details[key].title, details[key].links[0][1]);
    } else if (command === "github") {
      const profile = "https://github.com/jaagera";
      appendLink(result, "@jaagera ↗", profile);
      window.open(profile, "_blank", "noopener,noreferrer");
    } else if (command === "contact") {
      for (const item of document.querySelectorAll(".contact-links a")) appendLink(result, item.textContent.trim(), item.href);
    }
    group.append(result);
    output.append(group);
    if (output.childElementCount > 60) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
    input.focus();
  }
  select("#open-terminal").addEventListener("click", () => {
    dialog.showModal();
    input.focus();
  });
  select("#terminal-form").addEventListener("submit", event => {
    event.preventDefault();
    run(input.value);
  });
  select("#terminal-shortcuts").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) run(button.textContent);
  });
  input.addEventListener("keydown", event => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === "ArrowUp" ? -1 : 1)));
    input.value = history[cursor] || "";
  });
}

function initGitHub() {
  const button = select("#load-activity");
  const status = select("#activity-status");
  const rows = [...document.querySelectorAll("#repo-list a")];
  const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Checking GitHub…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const results = await Promise.allSettled(rows.map(async row => {
        const name = new URL(row.href).pathname.split("/").pop();
        const response = await fetch("https://api.github.com/repos/jaagera/" + encodeURIComponent(name), {
          signal: controller.signal,
          credentials: "omit",
          headers: { Accept: "application/vnd.github+json" }
        });
        if (!response.ok) throw new Error("Repository unavailable");
        const repo = await response.json();
        const date = new Date(repo.pushed_at);
        if (!repo.pushed_at || !Number.isFinite(date.getTime())) throw new Error("Missing push date");
        row.querySelector("small").textContent = [repo.language, "Last push " + dateFormat.format(date) + " UTC"].filter(Boolean).join(" · ");
      }));
      const loaded = results.filter(item => item.status === "fulfilled").length;
      if (loaded === rows.length) {
        status.textContent = "Latest public push dates loaded from GitHub.";
      } else {
        status.textContent = loaded
          ? "Some updates are unavailable. Each repository can still be opened."
          : "GitHub updates are unavailable. You can still visit each repository.";
      }
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
}

function initContact() {
  const form = select("#contact-form");
  const submit = form.querySelector('[type="submit"]');
  const actions = select("#draft-actions");
  const status = select("#contact-status");
  const email = select("#contact-email").href;
  let draft = "";
  submit.disabled = false;
  function showFieldError(field) {
    const error = document.getElementById(field.getAttribute("aria-describedby"));
    error.textContent = field.validationMessage;
    if (field.validity.valid) field.removeAttribute("aria-invalid");
    else field.setAttribute("aria-invalid", "true");
  }
  form.addEventListener("invalid", event => showFieldError(event.target), true);
  form.addEventListener("input", event => {
    const field = event.target;
    if (field.required) {
      field.setCustomValidity(field.value && !field.value.trim() ? "Please enter a value for this field." : "");
      if (field.hasAttribute("aria-invalid")) showFieldError(field);
    }
    draft = "";
    select("#open-email").removeAttribute("href");
    actions.hidden = true;
    submit.disabled = false;
    status.textContent = "";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submit.disabled) return;
    for (const field of form.querySelectorAll("[required]")) {
      field.setCustomValidity(field.value.trim() ? "" : "Please enter a value for this field.");
    }
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const value = name => String(fields.get(name)).trim();
    const body = value("message") + "\n\n" + value("name") + "\n" + value("email");
    const subject = value("subject");
    draft = "To: " + email.slice(7) + "\nSubject: " + subject + "\n\n" + body;
    select("#open-email").href = email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    submit.disabled = true;
    actions.hidden = false;
    status.textContent = "Draft ready. Open your email app to review and send, or copy the draft.";
    select("#open-email").focus();
  });
  select("#copy-draft").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draft);
      status.textContent = "Draft copied.";
    } catch {
      const copy = document.createElement("textarea");
      copy.value = draft;
      copy.readOnly = true;
      copy.setAttribute("aria-label", "Message draft to copy");
      status.replaceChildren("Select and copy your draft below.", copy);
      copy.focus();
      copy.select();
    }
  });
}

select("#copyright-year").textContent = new Date().getFullYear();
initNavigation();
initDialogs();
initProjectViews();
initFigure();
initTerminal();
initRetrieval();
initGitHub();
initContact();
