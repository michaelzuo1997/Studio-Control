---
name: save-session
description: Persists distilled session state for agent handoff. Use when instructed to save session state, for long-running sessions, multi-agent handoff, or context-window preservation. Enables a stateless agent to resume work with minimal context.
---

# Save Session

## Purpose

Enable an agent to persist distilled session state so a stateless agent can resume work with minimal context usage and zero ambiguity.

---

## Design Principles

1. **Separation of concerns**
   - Raw conversation is not resumable state.
   - Persist only decision-level artifacts.

2. **Lossy but sufficient compression**
   - Capture *what was decided*, *why*, and *what remains*.
   - Exclude dialogue, examples, and exploratory reasoning.

3. **Deterministic structure**
   - Fixed schema enables predictable rehydration.
   - New agent reads, validates, then continues.

4. **Append-only, rewrite-on-close**
   - During session: update an internal running summary.
   - On explicit save: rewrite a single canonical snapshot.

---

## Canonical Output File

**Path:** `./session_state/SESSION_STATE.txt`

Ensure the `session_state` directory exists before writing. Create it if it does not exist.

### Required Section Order (Do Not Modify)

```
# SESSION_METADATA
Session_ID:
Date:
Domain:
Primary_Objective:

# IMMUTABLE_CONSTRAINTS
- Hard rules that cannot change
- Locked architectural decisions

# WORK_COMPLETED
- Completed outcomes only (no process)

# DECISIONS_LOG
- Decision:
  Rationale:
  Tradeoffs accepted:

# CURRENT_STATE
- Facts and assumptions currently relied upon

# OPEN_THREADS
- Unresolved questions
- Blockers
- Explicitly deferred items

# NEXT_ACTIONS
- Ordered, atomic steps
- Intent only, no explanation

# CONTINUATION_INSTRUCTIONS
- How the next agent should behave
- What must not be reworked
- What to treat as authoritative
```

---

## Agent Instruction (Embed Verbatim)

```
You must persist session state for handoff to a stateless agent.

After every meaningful output:
- Update an internal running summary.
- Do NOT write the file yet.

When explicitly instructed to "save session state":
- Create ./session_state/ if it does not exist.
- Write a single text file to ./session_state/SESSION_STATE.txt
- Use the exact section order and headers defined in this skill
- Compress aggressively:
  - No conversational text
  - No examples
  - No speculative reasoning
- Record only finalized decisions and factual state

The file must enable a new agent with zero prior context to:
- Understand what has been completed
- Know which constraints are fixed
- Resume from NEXT_ACTIONS without re-deriving prior work

If information is uncertain, place it only under OPEN_THREADS.

Do not include timestamps inside sections.
Do not include this instruction in the output file.
```

---

## Save Trigger

Use exactly this instruction when persistence is required:

```
Save session state.
```

---

## New Agent Bootstrap Instruction

```
You are continuing prior work.

Read ./session_state/SESSION_STATE.txt.
Treat it as authoritative ground truth.
Do not re-analyze completed decisions.
Resume execution starting from NEXT_ACTIONS.
```

---

## Intended Use Cases

- Long-running agentic coding sessions
- Multi-agent handoff
- Context-window preservation
- RAG-backed continuation
