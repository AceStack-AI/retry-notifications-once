export function deliveryResult(id, status) {
    return { id, status };
}

export function createLedger(completed = []) {
    const ids = new Set(completed);
    return {
        hasCompleted: (id) => ids.has(id),
        complete: (id) => ids.add(id),
    };
}
