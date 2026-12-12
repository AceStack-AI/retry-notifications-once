import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

import { createLedger } from '../src/delivery-result.mjs';

const worker = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'worker.mjs')).href
    : new URL('../src/worker.mjs', import.meta.url).href;
const { deliverBatch } = await import(worker);

const job = (id, message = 'Your report is ready') => ({ id, destination: 'qa@example.test', message });

test('sends unique notifications and keeps an outcome for each job in order', async () => {
    const deliveries = [];
    const result = await deliverBatch([job('a'), job('b')], {
        ledger: createLedger(),
        deliver: async ({ id }) => deliveries.push(id),
    });
    assert.deepEqual(deliveries, ['a', 'b']);
    assert.deepEqual(result, [{ id: 'a', status: 'sent' }, { id: 'b', status: 'sent' }]);
});

test('skips completed work from a previous batch and duplicate IDs in this batch', async () => {
    const deliveries = [];
    const result = await deliverBatch([job('old'), job('a'), job('a', 'Different text')], {
        ledger: createLedger(['old']),
        deliver: async ({ id }) => deliveries.push(id),
    });
    assert.deepEqual(deliveries, ['a']);
    assert.deepEqual(result, [
        { id: 'old', status: 'duplicate' },
        { id: 'a', status: 'sent' },
        { id: 'a', status: 'duplicate' },
    ]);
});

test('a rejected delivery does not prevent another job from succeeding', async () => {
    const ledger = createLedger();
    const res = await deliverBatch([job('retry'), job('later')], {
        ledger,
        deliver: async ({ id }) => {
            if (id === 'retry') throw new Error('Provider temporarily unavailable');
        },
    });
    assert.deepEqual(res, [{ id: 'retry', status: 'retry' }, { id: 'later', status: 'sent' }]);
    assert.equal(ledger.hasCompleted('retry'), false);
    assert.equal(ledger.hasCompleted('later'), true);
});

test('a later batch can recover the failed job without delivering completed work again', async () => {
    const ledger = createLedger();
    const jobs = [job('repeat'), job('retry')];
    const sent = [];
    await deliverBatch(jobs, {
        ledger,
        deliver: async ({ id }) => {
            if (id === 'retry') throw new Error('Temporary error');
            sent.push(id);
        },
    });
    const res = await deliverBatch(jobs, { ledger, deliver: async ({ id }) => sent.push(id) });
    assert.deepEqual(res, [{ id: 'repeat', status: 'duplicate' }, { id: 'retry', status: 'sent' }]);
    assert.deepEqual(sent, ['repeat', 'retry']);
});
