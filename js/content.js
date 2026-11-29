// Source links are kept with each entry so readers can check the published work.
const github = "https://github.com/jaagera";
const campus = github + "/campusFlowPro";
const finance = github + "/finance-tracker";
const island = github + "/mystery-island";
const api = github + "/anthropic-api-practice";
const reflections = campus + "/blob/main/docs/learning-reflections.md";

export const details = {
  campus: {
    title: "CampusFlow Pro",
    category: "Software engineering",
    status: "Team project",
    summary: "A Python helpdesk for campus support teams. It brings requests from different channels into a single queue with an owner, a priority, and a visible history.",
    sections: [
      ["Objectives", "Record incidents, assign staff, surface unresolved tickets, and track progress against a deadline."],
      ["Architecture", "The command-line menu calls ticket, workflow, reporting, and storage modules. JSON keeps state between sessions."],
      ["My contribution", "The project credits Jacob Agera and Akpen Sesugh Cyprian. Jacob’s commits cover SLA cycles, audited ticket operations, state storage, and CLI integration."],
      ["Validation and lessons", "The repository includes unittest suites for workflow, storage, escalation, and reports. A reporting bug documented in the learning reflections showed why test fixtures need to match real event data."],
      ["Further work", "The published design decisions and test suite provide starting points for extending the workflow."]
    ],
    stack: ["Python", "JSON", "unittest"],
    links: [["GitHub repository", campus], ["Integration commit", campus + "/commit/339a9076b3"]]
  },
  finance: {
    title: "Finance Tracker",
    category: "Data management",
    status: "Prototype",
    summary: "A set of Python expense-tracking exercises that explore how financial records can be represented and saved between sessions.",
    sections: [
      ["Problem and objective", "An in-memory list disappears when a program exits. The project explores reading expense records from disk and writing changes back to a JSON file."],
      ["Implementation", "The tracker2.py prototype separates loading and saving into functions. Its expense model explores identifiers, ISO dates, and integer amounts in kobo."],
      ["Current limitations", "Amount conversion and the record fields used by the display routine still need to agree. The repository is a practice prototype."],
      ["Next checks", "Check the naira-to-kobo conversion against known amounts, then exercise saving and reloading the same record."]
    ],
    stack: ["Python", "JSON", "File I/O"],
    links: [["GitHub repository", finance], ["Persistence prototype", finance + "/blob/main/tracker2.py"]]
  },
  island: {
    title: "Mystery Island",
    category: "Game development",
    status: "Practice project",
    summary: "A text adventure that turns a small island into a state-management problem. The player moves between locations and uses limited energy and inventory to reach a lighthouse.",
    sections: [
      ["Problem and objective", "Use consistent rules for movement, pickups, and endings while allowing a player to inspect the available actions."],
      ["Architecture", "game.py handles state changes. main.py reads commands and presents their results. A player dictionary groups location, energy, inventory, and the game outcome."],
      ["Engineering decision", "A fresh inventory list on each new game keeps one session’s items out of another. Keeping input and display outside the rule functions makes individual moves testable."],
      ["Validation", "The repository includes tests/test_game.py and a separate decision log explaining how to reason about game state."]
    ],
    stack: ["Python", "Dictionaries", "Lists", "Functions"],
    links: [["GitHub repository", island], ["Design decisions", island + "/blob/main/DECISIONS.md"]]
  },
  api: {
    title: "Anthropic API Practice",
    category: "AI integration",
    status: "Practice experiment",
    summary: "A Python experiment comparing two entry points for a model request: a raw HTTP request and a request through the provider’s SDK.",
    sections: [
      ["Technical approach", "The repository contains raw_http.py and sdk_request.py. Reading them side by side gives a concrete example of the layer an SDK adds around a web API."],
      ["Scope", "The linked source is a practice exercise. The portfolio’s passage retrieval experiment runs locally and is independent of this API."]
    ],
    stack: ["Python", "HTTP", "SDK"],
    links: [["GitHub repository", api]]
  },
  escalation: {
    title: "One escalation per SLA cycle",
    category: "Case study / CampusFlow Pro",
    summary: "A support operator can check the same queue several times. The audit trail should record each overdue cycle once.",
    sections: [
      ["Problem", "Repeated checks could create multiple escalation events for one unresolved deadline."],
      ["Requirements", "Ignore resolved tickets, use a strict past-deadline check, and allow a new escalation after a ticket reopens."],
      ["Technical approach", "Compare a ticket’s current escalation_cycle with its escalated_cycle marker."],
      ["System design", "The SLA module owns deadlines and cycle markers. The history module records the event."],
      ["Implementation and contribution", "In this shared project, Jacob added the SLA fields, reopen cycles, and idempotent escalation, then integrated the event recorder."],
      ["Testing and validation", "The SLA and escalation suites cover deadline and repeat-check behavior. The published reflection identifies the critical-ticket boundary at exactly 60 minutes and immediately after it."],
      ["Challenge", "A previously escalated ticket needs to become eligible again when it reopens."],
      ["Engineering decision", "Track a cycle identifier instead of one permanent true/false flag. Record the event before marking the cycle."],
      ["Result", "A second check in the same cycle skips the duplicate. Reopening increments the cycle and starts a new deadline."],
      ["Lesson", "Tie an idempotency marker to the lifetime of the event it represents."]
    ],
    code: "return ticket.get(\"escalated_cycle\") == ticket[\"escalation_cycle\"]",
    links: [["Jacob’s implementation", campus + "/commit/45c4fb0769"], ["Escalation tests", campus + "/blob/main/tests/test_escalation.py"]]
  },
  storage: {
    title: "Protecting ticket state on load",
    category: "Case study / CampusFlow Pro",
    summary: "The helpdesk needs a clean start on first run and a safe recovery path when an existing state file is damaged.",
    sections: [
      ["Problem", "Replacing valid in-memory tickets with an empty collection after a failed load would discard the operator’s working state."],
      ["Requirements", "Initialize a missing file cleanly, report malformed input, and preserve the current state when loading fails."],
      ["Technical approach", "Load and validate the candidate JSON before the caller adopts it."],
      ["System design", "A storage module owns the on-disk schema. Its caller owns the active tickets and audit events."],
      ["Implementation and contribution", "Jacob’s storage commit adds version 2 state validation and atomic writes to the shared project."],
      ["Testing and validation", "The regression test test_failed_load_does_not_change_callers_state checks the caller’s data after an unsuccessful load."],
      ["Challenge", "Both an absent file and a damaged file can leave the loader without usable data, but they require different outcomes."],
      ["Engineering decision", "Return an initial state for a missing file. Raise StorageError for invalid input."],
      ["Result", "A failed load leaves the existing in-memory tickets available to the caller."],
      ["Lesson", "Validate replacement data completely before changing application state."]
    ],
    links: [["Jacob’s storage commit", campus + "/commit/d243e716ac"], ["Learning reflection", reflections]]
  },
  "game-note": {
    title: "Separating game rules from the command line",
    category: "Journal / Software design / 03 Nov 2026",
    summary: "From the Mystery Island design notes: asking for input and deciding whether a move is legal are separate responsibilities.",
    sections: [
      ["A move as a function call", "The command-line loop reads a choice. The rule function validates the action, updates the player’s state, and returns a message for the interface to display."],
      ["Practical example", "A test can construct a player and submit an invalid action. It can then compare location, energy, and inventory before and after the call without scripting a terminal session."],
      ["Key lesson", "Keeping input and output outside game logic lets tests describe the rules directly."]
    ],
    code: 'player = {\n    "name": name, "location": "Beach", "energy": 5,\n    "inventory": [], "game_over": False, "result": None\n}',
    links: [["Original design notes", island + "/blob/e397f7d875/DECISIONS.md"]]
  },
  "test-note": {
    title: "When a passing test hides a broken report",
    category: "Journal / Testing & validation / 15 Oct 2026",
    summary: "In Jacob’s CampusFlow reflection, a report returned zero after a real escalation even though its unit test passed.",
    sections: [
      ["The mismatch", "The fixture included an escalation_cycle field on an event. The real event recorder didn’t produce that field."],
      ["Practical example", "Create a ticket, escalate it through the real operation, then ask the report for its count. This exercises the same records the CLI creates."],
      ["What changed", "Jacob changed the metric to use the ticket’s escalated_cycle marker and changed the test to call the escalation function."],
      ["Key lesson", "A fixture can accidentally encode the same mistaken assumption as the code under test."]
    ],
    links: [["Original learning reflection", reflections], ["Integration and report fix", campus + "/commit/339a9076b3"]]
  }
};

export const projectKeys = ["campus", "finance", "island", "api"];
