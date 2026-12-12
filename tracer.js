/**
 * Creates a state snapshot tracer for step-by-step algorithm debugging.
 * @param {boolean} [enabled=true] Enables or disables frame recording and output.
 * @returns {{ snap: Function, print: Function, frames: Array<object> }} A tracing control object.
 */
function createTracer(enabled = true) {
    const frames = [];

    /**
     * Records a snapshot of the current state in the trace log.
     * @param {string} label A short label describing the current step or execution point.
     * @param {unknown} state A snapshot of the data or state at this step.
     * @returns {void}
     */
    function snap(label, state) {
        if (!enabled) return;
        frames.push({
            step: frames.length + 1,
            label,
            state: structuredClone(state),
        });
    }

    /**
     * Prints the accumulated trace frames to the console.
     * @param {number} [limit=30] Maximum number of frames to print (remaining frames will be omitted).
     * @returns {void}
     */
    function print(limit = 30) {
        if (!enabled || frames.length === 0) return;
        console.log(`\n--- Trace (${frames.length} frames) ---`);
        for (const f of frames.slice(0, limit)) {
            console.log(`#${f.step} [${f.label}] ${JSON.stringify(f.state)}`);
        }
        if (frames.length > limit) {
            console.log(`... (${frames.length - limit} more frames omitted)`);
        }
    }

    return { snap, print, frames };
}

module.exports = { createTracer };
