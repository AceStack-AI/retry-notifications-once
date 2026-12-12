# Recover notification delivery

A report service consumes a queue that can hand the same notification to the worker again. The current worker sends some notifications twice and stops handling the batch after a temporary delivery failure. Repair the worker so a later batch can retry the failed notification and keep processing unrelated work.

## Run locally

Requires Node.js 22 or newer and npm. The exercise has no dependencies and uses synthetic destinations. Run `npm ci` and `npm test`. The starter intentionally fails three of the four public tests.

## Task

- Use the queue job ID to recognize work already completed, including duplicates later in the same batch.
- Mark a job complete only after the delivery adapter succeeds. A rejected delivery should return `retry` so the queue can retry that job.
- Keep processing the remaining jobs and return one ordered outcome per input. Use the existing `{ id, status }` contract with `sent`, `duplicate`, or `retry`.
- Add a test for a further edge case and explain what happens if the process stops between delivery and saving the completion marker.

Keep changes in `src/worker.mjs` and tests. Start with [the architecture](architecture.md). The exercise models a serial worker with a shared completion ledger. The delivery adapter rejects temporary failures and the in-memory ledger is reliable for this exercise.
