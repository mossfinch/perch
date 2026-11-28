// The raw material: what the agents did, written down without judgement, and the settle
// layer that turns a stream of events back into turns.
// One of the island suite's files; `tests/island-roster.js` is what knows they all
// exist. Run them together; a single file run is a partial answer.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { viewModelSource, DATA_HOME_SWIFT, islandPath, pkgPath } = require("./island-paths");

test("event log: record without judging, and time must match the human's clock", () => {
  const log = fs.readFileSync(islandPath("AgentEventLog.swift"), "utf8");

  // ISO8601DateFormatter defaults to UTC (trailing Z) while day-splitting
  // uses the local zone. Diverge and the report is off by a whole timezone.
  assert.match(log, /f\.timeZone = TimeZone\.current/, "the timestamp must set the local zone explicitly, or the report is a timezone off");

  // Everything the island writes stays in ~/.perch/island; no shared
  // directories, no paths outside that folder. Strip comments first so words
  // legitimately used in comments don't collide.
  const code = (s) => s.replace(/\/\/.*$/gm, "").replace(/^\s*\/\/\/.*$/gm, "");
  assert.match(log, /appendingPathComponent\("agent-events"\)/);
  assert.doesNotMatch(code(log), /Shared\//);

  // Broken observability must never affect the island's work: all writes on
  // the serial queue, and no try! / crashes
  assert.match(log, /queue\.async/);
  assert.doesNotMatch(log, /try!/);
  // Log the full path, not the display name: future grouping by directory depends on it
  const vm = viewModelSource();
  assert.match(vm, /AgentEventLog\.append\(project: dir, source: source, event: status\.logName\)/);
  assert.doesNotMatch(vm, /AgentEventLog\.append\([^)]*(displayName|ProjectCaption\.name)/);

  const rep = fs.readFileSync(pkgPath("island-day-report.py"), "utf8");
  // The report may only claim what it knows: "how long you and the agents
  // worked together", never how focused you were. Check only lines that
  // actually print: the docstring legitimately explains "never claims to
  // know how focused", and that explanation must stay.
  const printed = rep.split("\n").filter((l) => l.includes("print(")).join("\n");
  assert.doesNotMatch(printed, /focus/i, "the report must not claim to know your focus — the island cannot see the human");
  // Old logs end in Z; reading must convert, never treat it literally as local time
  assert.match(rep, /astimezone\(\)/);

  // Behavior test: turns must cut as "complete closes one, the next working
  // opens a new one", and two (source, project) pairs in parallel are two
  // independent lines. Grepping cannot catch a wrong cut.
  const out = execFileSync("python3", ["-B", "-c", `
import importlib.util, json
from datetime import datetime, timedelta
spec = importlib.util.spec_from_file_location("rep", ${JSON.stringify(pkgPath("island-day-report.py"))})
rep = importlib.util.module_from_spec(spec); spec.loader.exec_module(rep)
# Same rule as the codex installer: importing and turn-cutting must work with
# no island installed, or this test only passes on the author's machine.
def no_app(*a, **k):
    raise SystemExit("no island installed")
rep._app_group = no_app
t0 = datetime(2026,7,28,9,0,0)
def e(sec, ev, proj, src): return {"dt": t0+timedelta(seconds=sec), "event": ev, "project": proj, "source": src}
evs = [
  e(0,"working","/x/a","claude"), e(5,"working","/x/a","claude"),   # tool calls within one turn
  e(10,"waiting","/x/a","claude"), e(60,"complete","/x/a","claude"),# turn 1 = 60s
  e(100,"working","/x/a","claude"), e(130,"complete","/x/a","claude"),# turn 2 = 30s
  e(20,"working","/x/b","codex"),                                    # turn 3, no complete
]
ts = rep.turns(evs)
closed = [(b-a).total_seconds() for a,b,_,_ in ts if b]
print(json.dumps({"turns": len(ts), "closed": sorted(closed),
                  "open": sum(1 for _,b,_,_ in ts if b is None)}))
`], { encoding: "utf8" });
  const r = JSON.parse(out);
  assert.equal(r.turns, 3, "each line cuts its own turns: a has two + b has one");
  assert.deepEqual(r.closed, [30, 60], "turn duration = first working to complete; mid-turn tool calls open no new turn");
  assert.equal(r.open, 1, "a turn without complete must stay marked open, never counted as 0 seconds");
});


// The real writer against the real reader; the only test that runs
// `AgentEventLog`'s write path at all. Three things below are load-bearing for
// the whole flow reading:
//
//   - the timestamp the writer emits must be one the reader can parse. Give the
//     writer fractional seconds and `recent` returns nothing from that moment
//     on: the verdict and the week go permanently to zero while the daily report
//     (Python parses either shape) keeps working, so the two languages split
//     with no error anywhere.
//   - the window's upper bound is closed. `DayFlow.week` asks for the day minus
//     one second because of that; make it half-open and every event stamped
//     23:59:59 falls into no day at all.
//   - the file a line lands in is named for the local day of its own timestamp.
test("what the event log writes is what the event log reads back", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "perch-log-roundtrip-"));
  const main = path.join(tmp, "main.swift");
  const binary = path.join(tmp, "roundtrip");
  fs.writeFileSync(main, `
import Foundation
let dir = URL(fileURLWithPath: CommandLine.arguments[1])
// A fixed local day, and the last second of it: the boundary the day window
// depends on. Built from components so the machine's own zone is what is tested.
var c = DateComponents()
c.year = 2026; c.month = 8; c.day = 12
let cal = Calendar.current
let dayStart = cal.date(from: c)!
let atNoon = dayStart.addingTimeInterval(12 * 3600)
let lastSecond = dayStart.addingTimeInterval(24 * 3600 - 1)
let nextDay = dayStart.addingTimeInterval(24 * 3600)

AgentEventLog.write(project: "/p/one", source: "claude", event: "working", at: atNoon, into: dir)
AgentEventLog.write(project: "/p/two", source: "codex", event: "complete", at: lastSecond, into: dir)
AgentEventLog.write(project: "/p/three", source: "claude", event: "waiting", at: nextDay, into: dir)

// Exactly what DayFlow.week asks for: the whole day, stopping one second short
// of midnight.
let got = AgentEventLog.recent(since: dayStart, now: dayStart.addingTimeInterval(24 * 3600 - 1), from: dir)
let rows = got.map { ["event": $0.event, "project": $0.project, "source": $0.source,
                      "offset": Int($0.time.timeIntervalSince(dayStart))] }
let files = (try? FileManager.default.contentsOfDirectory(atPath: dir.path))?.sorted() ?? []
print(String(data: try! JSONSerialization.data(withJSONObject: ["rows": rows, "files": files]),
             encoding: .utf8)!)
`);
  execFileSync("swiftc", [islandPath("AgentEventLog.swift"), islandPath("FlowMath.swift"),
                          DATA_HOME_SWIFT, main, "-o", binary], { stdio: "pipe" });
  const got = JSON.parse(execFileSync(binary, [tmp], { encoding: "utf8" }));

  // Control: the writer really wrote, or every assertion below is about nothing.
  assert.deepEqual(got.files.filter((f) => f.endsWith(".jsonl")).sort(),
    ["2026-08-12.jsonl", "2026-08-13.jsonl"],
    "control: the writer did not produce one file per local day");

  // ① Everything inside the window comes back, in time order, field for field.
  assert.deepEqual(got.rows, [
    { event: "working", project: "/p/one", source: "claude", offset: 12 * 3600 },
    { event: "complete", project: "/p/two", source: "codex", offset: 24 * 3600 - 1 },
  ], "the writer and the reader disagree about what was written");
  // ② …and the one at 23:59:59 is in it. That is why the day window
  //    may stop one second short of midnight instead of dropping data.
  assert.ok(got.rows.some((r) => r.offset === 24 * 3600 - 1),
    "the last second of the day was dropped — the window's upper bound went half-open");
  // ③ …and the event a second later is not, because it belongs to the next day.
  assert.ok(!got.rows.some((r) => r.project === "/p/three"),
    "an event from the next day leaked into this one");
});

test("the settle layer cuts orphan welds, trusts completes, and flow bridges parallel work", () => {
  // An interrupted turn (no complete) welded to the next session by pure
  // pairing turns a stretch of seconds into hours. The settle layer exists to
  // cut exactly that weld, while still trusting a complete across mid-turn
  // silence, because a tool can run for many quiet minutes and truncating it
  // would halve a genuine turn.
  const out = execFileSync("python3", ["-B", "-c", `
import importlib.util, json
from datetime import datetime, timedelta
spec = importlib.util.spec_from_file_location("rep", ${JSON.stringify(pkgPath("island-day-report.py"))})
rep = importlib.util.module_from_spec(spec); spec.loader.exec_module(rep)
def no_app(*a, **k):
    raise SystemExit("no island installed")
rep._app_group = no_app
t0 = datetime(2026,7,28,9,0,0)
def e(sec, ev, proj, src): return {"dt": t0+timedelta(seconds=sec), "event": ev, "project": proj, "source": src}
evs = [
  # line A: interrupted at 30s, silent ~4h, new session, complete: the weld case
  e(0,"working","/x/a","claude"), e(30,"working","/x/a","claude"),
  e(14000,"working","/x/a","claude"), e(14100,"complete","/x/a","claude"),
  # line B: 600s turn with a long quiet middle; the complete must be trusted
  e(0,"working","/x/b","codex"), e(600,"complete","/x/b","codex"),
]
st = rep.settled(evs)
closed = sorted(int((b-a).total_seconds()) for a,b,_,_,tr in st if not tr)
trunc  = sorted(int((b-a).total_seconds()) for a,b,_,_,tr in st if tr)
fl = rep.flow_stretches(st)
print(json.dumps({
  "closed": closed, "trunc": trunc,
  "stretches": len(fl),
  "flow": int(sum((b-a).total_seconds() for a,b in fl)),
}))
`], { encoding: "utf8" });
  const s = JSON.parse(out);
  assert.deepEqual(s.trunc, [30], "the interrupted turn is cut at its last event, not welded to the next session");
  assert.deepEqual(s.closed, [100, 600],
    "the new session closes at its own complete (100s), and the quiet-middle turn keeps its full 600s — completes are trusted");
  // Flow: line B's 600s turn covers line A's fragment (parallel work bridges),
  // then a 4-hour break, then the second session: two stretches, 700s total.
  assert.equal(s.stretches, 2, "parallel lines merge into one stretch; a 4-hour silence breaks it");
  assert.equal(s.flow, 700, "stretch length is wall-clock first-start to last-end, summed");
});

test("Codex titles follow the conversation across project folders", () => {
  // A synthetic home holding a database shaped like the Codex app's: one folder with two
  // conversations (the older one titled, the newer one titled too), one with an untitled
  // conversation, and a row whose folder lies outside the app's own.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "perch-codex-title-"));
  const home = path.join(tmp, "home");
  const made = `${home}/Documents/Codex/2026-01-02/ni-hao`;
  const untitled = `${home}/Documents/Codex/2026-01-02/zao-an`;
  const elsewhere = `${home}/Developer/thing`;
  fs.mkdirSync(path.join(home, ".codex"), { recursive: true });
  const broken = path.join(tmp, "broken");
  fs.mkdirSync(path.join(broken, ".codex"), { recursive: true });
  const idle = path.join(tmp, "idle");
  fs.mkdirSync(path.join(idle, ".codex"), { recursive: true });
  execFileSync("python3", ["-B", "-c", `
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
db.execute("CREATE TABLE threads (id TEXT PRIMARY KEY, name TEXT, cwd TEXT, updated_at_ms INTEGER)")
db.executemany("INSERT INTO threads VALUES (?,?,?,?)", [
  ("older", "Older title", sys.argv[2], 1000),
  ("newer", "Newer title", sys.argv[2], 2000),
  ("blank", "", sys.argv[3], 3000),
  ("away", "Away title", sys.argv[4], 4000),
  ("parallel", "Other title", sys.argv[4], 5000),
])
db.commit()
import os
history = sqlite3.connect(os.path.join(os.path.dirname(sys.argv[1]), "thread_history_1.sqlite"))
history.execute("CREATE TABLE thread_turns(thread_id TEXT, rollout_ordinal INTEGER, status TEXT, completed_at INTEGER)")
history.executemany("INSERT INTO thread_turns VALUES (?,?,?,?)", [
  ("older", 1, "completed", 30), ("older", 2, "inProgress", None),
  ("newer", 1, "interrupted", 40)
])
history.commit()
old = sqlite3.connect(sys.argv[5])
old.execute("CREATE TABLE threads (id TEXT PRIMARY KEY)")
old.commit()
# Write-ahead mode, closed: the side files are gone, as when no Codex process is running.
idle = sqlite3.connect(sys.argv[6])
idle.execute("PRAGMA journal_mode=WAL")
idle.execute("CREATE TABLE threads (id TEXT PRIMARY KEY, name TEXT, cwd TEXT, updated_at_ms INTEGER)")
idle.execute("INSERT INTO threads VALUES ('older', 'Older title', ?, 1000)", (sys.argv[7],))
idle.commit()
idle.close()
`, path.join(home, ".codex", "state_5.sqlite"), made, untitled, elsewhere,
     path.join(broken, ".codex", "state_5.sqlite"), path.join(idle, ".codex", "state_5.sqlite"),
     `${idle}/Documents/Codex/2026-01-02/ni-hao`]);

  const agDir = path.join(home, ".gemini", "antigravity");
  const groups = path.join(home, ".gemini", "config", "projects");
  fs.mkdirSync(agDir, { recursive: true });
  fs.mkdirSync(groups, { recursive: true });
  fs.writeFileSync(path.join(groups, "outside-of-project.json"), JSON.stringify({ name: "Sandbox" }));
  execFileSync("python3", ["-B", "-c", `
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
db.execute("PRAGMA journal_mode=WAL")
db.execute("CREATE TABLE conversation_summaries(conversation_id TEXT PRIMARY KEY, title TEXT, project_id TEXT)")
db.executemany("INSERT INTO conversation_summaries VALUES (?, ?, 'outside-of-project')",
               [('one', 'First task'), ('two', 'Second task'), ('new', '')])
db.commit()
`, path.join(agDir, "conversation_summaries.db")]);
  const main = path.join(tmp, "main.swift");
  const binary = path.join(tmp, "probe");
  fs.writeFileSync(main, `
import Foundation
struct ProjectStatus { let name: String; let source: String; let dir: String }
let home = CommandLine.arguments[1], broken = CommandLine.arguments[2], idle = CommandLine.arguments[3]
let made = home + "/Documents/Codex/2026-01-02/ni-hao"
func t(_ dir: String, _ session: String?, _ h: String = home) -> Any { CodexThreadTitle.title(dir: dir, session: session, home: h) ?? NSNull() }
let out: [String: Any] = [
  "background": CodexThreadTitle.isBackgroundSession("unlisted", home: home),
  "known": CodexThreadTitle.isBackgroundSession("older", home: home),
  "unreadable": CodexThreadTitle.isBackgroundSession("older", home: "/nonexistent-home"),
  "aborted": CodexThreadTitle.ended("newer", since: Date(timeIntervalSince1970: 35), home: home),
  "nextTurn": CodexThreadTitle.ended("older", since: Date(timeIntervalSince1970: 20), home: home),
  "oldAbort": CodexThreadTitle.ended("newer", since: Date(timeIntervalSince1970: 41), home: home),
  "byId": t(made, "older"),
  "unknownId": t(made, "not-there"),
  "noId": t(made, nil),
  "idWithoutTitle": t(made, "blank"),
  "untitledFolder": t(home + "/Documents/Codex/2026-01-02/zao-an", nil),
  "emptyFolder": t(home + "/Documents/Codex/2026-01-02/none", nil),
  "ag": ["one", "two", "new", "absent"].map { id in
      let name = ProjectCaption.name(dir: "/work/tree", source: "antigravity", session: id, home: home)
      return ProjectCaption.caption(ProjectStatus(name: name, source: "antigravity", dir: "/work/tree"))
  },
  "parallel": t(home + "/Developer/thing", "parallel"),
  "noProjectId": t(home + "/Developer/thing", nil),
  "outside": t(home + "/Developer/thing", "away"),
  "noDatabase": t(made, "older", "/nonexistent-home"),
  "oldSchema": t(broken + "/Documents/Codex/2026-01-02/ni-hao", "older", broken),
  "idleWal": t(idle + "/Documents/Codex/2026-01-02/ni-hao", "older", idle),
  "codexName": ProjectCaption.name(dir: made, source: "codex", session: nil, home: home),
  "claudeName": ProjectCaption.name(dir: made, source: "claude", session: nil, home: home),
  "plainName": ProjectCaption.name(dir: home + "/Developer/thing", source: "codex", session: "away", home: home),
  "caption": ProjectCaption.caption(ProjectStatus(name: "Newer title", source: "codex", dir: "/workspace/thing")),
]
print(String(data: try! JSONSerialization.data(withJSONObject: out, options: [.sortedKeys]), encoding: .utf8)!)
`);
  execFileSync("swiftc", [islandPath("CodexThreadTitle.swift"), islandPath("ProjectCaption.swift"),
                          DATA_HOME_SWIFT, main, "-o", binary], { stdio: "pipe" });
  const got = JSON.parse(execFileSync(binary, [home, broken, idle], { encoding: "utf8" }));

  // Control: the database is really read, or every nil below proves nothing.
  assert.equal(got.background, true);
  assert.equal(got.known, false);
  assert.equal(got.unreadable, false);
  assert.equal(got.aborted, true);
  assert.equal(got.nextTurn, false);
  assert.equal(got.oldAbort, false);
  assert.equal(got.noId, "Newer title", "control: the synthetic database was not read at all");
  // ① The conversation's own id wins over the folder's newest conversation.
  assert.equal(got.byId, "Older title", "the id was ignored in favour of the folder");
  // An explicit unknown id cannot borrow the latest title in its folder.
  assert.equal(got.unknownId, null);
  // ③ A known id with no title yet is not replaced by another conversation's title.
  assert.equal(got.idWithoutTitle, null, "an untitled conversation borrowed a neighbour's title");
  assert.equal(got.untitledFolder, null, "an empty title was shown as a name");
  assert.equal(got.emptyFolder, null);
  // Concurrent threads in a shared workspace keep their own names.
  assert.equal(got.outside, "Away title");
  assert.deepEqual(got.ag, ["antigravity · Sandbox · First task", "antigravity · Sandbox · Second task",
                            "antigravity · Sandbox", "antigravity · tree"]);
  assert.equal(got.parallel, "Other title");
  assert.equal(got.noProjectId, null);
  // ⑤ No database, or one this code no longer understands: quietly the folder's name.
  assert.equal(got.noDatabase, null);
  assert.equal(got.oldSchema, null, "a changed schema produced something other than nil");
  // A write-ahead database with its side files gone cannot be opened read-only. Every event
  // comes from a running codex, which keeps them, so this only pins that it fails quietly.
  assert.equal(got.idleWal, null);
  // ⑥ The card's name: the title for codex, the folder for any other agent in the same folder.
  assert.equal(got.codexName, "Newer title");
  assert.equal(got.claudeName, "ni-hao", "a Claude line in a Codex folder took the Codex title");
  assert.equal(got.plainName, "Away title");
  // ⑦ The agent leads: the cell cuts the end of a long caption, and a title can be long.
  assert.equal(got.caption, "codex · thing · Newer title", "the caption must list agent, project, then conversation");
});
