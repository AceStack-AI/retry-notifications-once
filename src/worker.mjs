import { deliveryResult } from './delivery-result.mjs';

export async function deliverBatch(jobs, { deliver, ledger }) {
    const outcomes = [];
    for (const job of jobs) {
        await deliver(job);
        ledger.complete(job.id);
        outcomes.push(deliveryResult(job.id, 'sent'));
    }
    return outcomes;
}
