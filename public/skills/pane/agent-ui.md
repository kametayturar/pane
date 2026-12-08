# Agent UI – the screens of an agent product

How to design the interface of a product where an agent does work for the user: which Pane piece shows each moment of a run, and the one rule that makes each moment feel right. Read it before you lay out an agent screen or pick pieces for one. Use invented names (Northwind, a "Quarterly close" run), never a real client. For the look of the pieces see [look.md](https://paneui.vercel.app/skills/pane/look.md); for the full list with install commands see [catalog.md](https://paneui.vercel.app/skills/pane/catalog.md).

## The idea

A run is a sequence of moments. The user needs to know three things at every one of them: **what the agent is doing, what it needs from me, and what it will cost or change**. Pick a piece for each moment, keep one status vocabulary across all of them, and keep two controls reachable from the first token to the last: **stop** and **see what happened**.

## Moment by moment

Every piece named here is in `registry.json`; install it with `node add.mjs <slug>` (see the catalog).

| Moment | Pane pieces | The rule |
| --- | --- | --- |
| Idle, composer | `ai-composer`, `chat-composer`, `effort-sentence`, `model-picker`, `scope-words` | Say before sending what the run may do and how hard it will think. Show the permission level and the effort next to the send button, not in settings. |
| Thinking | `thinking-loader`, `thinking-state`, `thought-stack`, `reasoning-tree` | Show that work is happening within 200 ms, then what kind (searching, reading, planning). Fold the steps away when the answer arrives; never hide them for good. |
| Streaming answer with sources | `ai-answer`, `ai-chat`, `provenance-trail`, `message-actions` | Cite while it streams, not after. Every claim that has a source gets a chip that previews it; a claim without one says so. Stop stays in place while tokens arrive. |
| Plan and plan approval | `agent-plan`, `plan-words`, `progress-tracker` | Show the whole plan before step one runs, and let the user change it. A step that waits on the user says why, in words. |
| Tool call | `tool-call-card`, `tool-headline`, `terminal-transcript`, `browser-agent` | Show the action (the tool, its arguments, the target) before you ask for approval, and the result in the same place after. The raw output folds away but stays one click off. |
| Permission, approval | `approval-card`, `agent-approvals`, `permission-request`, `scope-words`, `action-drum`, `hold-to-confirm`, `decision-inbox` | Name the exact action and its scope ("Send 14 invoices from Northwind"), give a clear deny that is as big as approve, and say what always-allow will cover. The slower the undo, the heavier the confirm. |
| Long-running progress, background | `progress-tracker`, `agent-tasks`, `agent-orchestrator`, `odometer`, `steer-swap`, `agent-routines`, `pulled-focus`, `browser-agent` | The user may leave. Show an estimate or an honest "unknown", keep one live clock, and when they come back lead with the one thing that needs them, not a replay. Steering must reach a running agent without stopping it. |
| Error and retry | `run-health`, `tool-call-card` (error state), `message-actions`, `agent-tasks`, `toaster`, `undo-countdown`, `checkpoint-rail` | Say what failed, in which step, and what is safe to retry; the retry button sits on the failed step, not at the top. Keep what finished. Colour is for the failure only. |
| Handoff between agents | `same-page`, `agent-orchestrator`, `agent-timeline`, `merge-range` | Name who has the work now and what was passed on. The next agent starts from the same document, not from a summary the user cannot see. |
| Clarifying question | `fill-in`, `decision-inbox`, `smart-recommendation` | Ask at the point of the blank, in the sentence the agent was writing. Offer two or three answers and a free one, and resume by itself when answered. Ask once, not per step. |
| Done, receipt, cost | `usage-meter`, `usage-forecast`, `change-summary`, `agent-timeline` | Never hide cost. Show tokens, time and money for this run as a short receipt (`agent-timeline` carries a live token and cost counter), next to what the run changed, and the user's remaining budget. |
| Review of changes | `diff-review`, `change-tree`, `change-summary`, `ai-side-panel`, `checkpoint-rail` | Show the change as a diff, the size of the change first (+42 −7, 6 files), then each hunk with accept and reject on the keyboard. Nothing is applied until the user says so, and applying can be undone. |

Pieces that frame several moments: `app-shell` (the sidebar frame), `agent-workbench` (a document co-edited with an agent), `mission-control` (many agents and the queue that needs a human), `run-scrubber` (replay a finished run).

### Rules that cut across moments

- **Action before approval.** Never ask "Allow?" about something the user has not seen. The tool call card renders first; approval is a state of it, not a separate dialog.
- **Stop is always reachable.** One control, same place, from the first token. It ends the run cleanly and says what was done and what was not.
- **Cost is visible while it accrues.** A small live counter during the run, the summary at the end. The user should never learn the price from a bill.
- **One thing needs you at a time.** If several agents wait, queue them and show the oldest first with a count.
- **Say who is acting.** User, agent, sub-agent, system: a name or an initial on every step, so a handoff is visible.
- **Reversible by default.** Prefer an undo window to an "are you sure?"; ask first only for what cannot be undone.
- **Motion tells state.** A step ticking, a line streaming, a card sliding into a receipt. No motion for decoration, and a still version for reduced motion.

## One status vocabulary

Use these six words everywhere an agent, task, step or run has a state. Say them in plain text with a shape or small icon; colour is only for `failed`.

| Word | Meaning | User can |
| --- | --- | --- |
| `queued` | Accepted, not started | Cancel, reorder |
| `running` | The agent is working | Stop, steer |
| `waiting` | Blocked on the user (approval, answer, review) | Answer |
| `done` | Finished with a result | Review, undo |
| `failed` | Stopped by an error | Retry, see why |
| `cancelled` | Stopped on purpose by the user or a rule | Restart |

Some pieces use other words today. When you wire several together, map their values to the six above in one small function instead of showing both vocabularies. Read from the pieces' exported types:

| Piece | Type | Values today |
| --- | --- | --- |
| `agent-tasks` | `AgentTaskStatus` | `queued`, `setting-up`, `running`, `ready`, `merged`, `failed`, `cancelled` |
| `agent-orchestrator` | `LaneStatus` | `planned`, `starting`, `running`, `error`, `returned`, `failed`, `stopped` |
| `odometer` | `OdometerPhase` | `working`, `needs`, `done` |
| `agent-plan` | `PlanStepStatus` | `pending`, `active`, `done`, `failed` |
| `tool-call-card` | `ToolCallStatus` | `running`, `success`, `error` |
| `approval-card` | `ApprovalStatus` | `pending`, `approved`, `denied` |
| `ai-composer` | `TurnStatus` | `thinking`, `streaming`, `done`, `stopped`, `error` |
| `model-arena` | `PaneStatus` | `idle`, `thinking`, `writing`, `done`, `stopped`, `failed` |
| `run-health` | `RunHealthStatus` | `ok`, `degraded`, `failed`, `none` |
| `mission-control` (screen) | `LaneStatus` | `live`, `waiting`, `failed`, `idle`, `held` |
| `agent-run` (screen) | `RunStatus` | `running`, `waiting`, `done`, `stopped`, `denied` |

How the other words map:

| Today | Use |
| --- | --- |
| `planned`, `pending`, `setting-up`, `starting` | `queued` |
| `active`, `working`, `live`, `writing`, `thinking`, `streaming` | `running` |
| `needs`, `held`, `pending` (of an approval) | `waiting` |
| `success`, `ready`, `merged`, `returned`, `approved`, `ok` | `done` |
| `error`, `degraded` | `failed` |
| `stopped`, `denied`, `canceled` | `cancelled` |

If a piece has a paused state, keep it as a sub-state of `running` (the run exists and can resume) and show it as a plain word.

## Compose a full agent screen

The layout that works, top to bottom and left to right:

1. **Frame.** `app-shell` for the sidebar and workspace; on a dense tool, `instrument-shell`.
2. **Thread, centre.** Messages as `ai-chat` or `ai-answer`; the run is a block inside the thread: `agent-plan` at the top, then one `tool-call-card` per action, an `approval-card` where the run waits, and the result.
3. **Composer, bottom.** `ai-composer` with the model and effort menu; the stop control replaces send while the run is `running`.
4. **Side panel, right.** What the run touched: `change-tree` and `diff-review`, then `change-summary` and `usage-meter` when it is `done`. `agent-timeline` for a debugger tab.
5. **Background.** `agent-tasks` so work that continues after the user leaves can call them back.

Screens in the repo that already do this, in `src/components/screens/`:

| Screen | What it shows | Read it for |
| --- | --- | --- |
| `agent-run` | One run: plan ticking, tool calls, an approval it waits on, the draft as a diff | The whole run in one column; status words `running` to `done` |
| `agent-chat` | A chat with an orchestrating agent, the agents at work and a brief beside it | Thread, agents panel and side brief together |
| `agent-workbench` | Co-editing a document with an agent: its cursor, tracked suggestions, margin notes, a tape | Review and undo inside the document |
| `mission-control` | Many agents, live throughput, a queue that needs a human, a run log | The "one thing needs you" queue |
| `research-desk` | An agent writes a brief and every claim traces to its source | Sources while it writes |

These screens draw their own markup in one file; treat them as the reference layout and the pieces above as the parts. When you build your own, start from the screen closest to your product and replace the parts, not the layout.

## Checklist before you hand it over

- Each moment in the run has a piece or a deliberate gap; you can say why.
- The same six status words appear everywhere, and `failed` is the only coloured one.
- Stop is reachable at every moment of `running`; the action is shown before it is approved; cost is visible during and after.
- The empty, thinking, waiting, failed and done states each exist and were looked at, not just the happy path.
- Light, dark, Glass and Mono, 390 px and keyboard-only all work; reduced motion shows a still.
