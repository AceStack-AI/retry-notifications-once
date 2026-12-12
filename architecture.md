# Architecture

- A queue adapter calls `deliverBatch` with jobs in queue order. IDs identify logical notifications and remain stable across attempts.
- The worker owns the outcome contract. The queue retries outcomes marked `retry` and acknowledges `sent` and `duplicate`.
- The injected delivery adapter simulates external delivery. The runner has no network or credentials.
- The injected ledger tracks completed job IDs and survives across batches in the same worker process.

The tests exercise the worker boundary with synthetic deliveries. The adapter and ledger are separate so candidates can explain what stronger coordination a production worker would require.
