const Table = require("cli-table3");
const pc = require("picocolors");

/**
 * @typedef {Object} TestCase
 * @property {unknown} input Input data for the function (cloned using `structuredClone` before each invocation).
 * @property {unknown} expected Expected result of the function execution (compared using `JSON.stringify`).
 */

/**
 * @typedef {Object} AlgorithmEntry
 * @property {string} name Name of the algorithm or approach to display in the comparison table.
 * @property {(input: unknown, countStep: () => void) => unknown} fn The algorithm function being tested.
 */

/**
 * Runs a set of test cases against an algorithm function, measures the number of steps and execution time,
 * then prints a results table and details of failed tests to the console.
 * @param {string} name Name of the test suite or algorithm being tested.
 * @param {(input: unknown, countStep: () => void) => unknown} fn Algorithm function; receives a step counter `countStep()` as its second argument.
 * @param {Array<TestCase>} cases Array of test cases with `input` and `expected` properties.
 * @returns {void}
 */
function runTests(name, fn, cases) {
    console.log(`\n${pc.bold(pc.cyan(`=== ${name} ===`))}`);
    let passed = 0;

    const table = new Table({
        head: ["#", "Status", "Steps", "Time (ms)"],
        colAligns: ["right", "center", "right", "right"],
    });

    const failures = [];

    for (const [i, { input, expected }] of cases.entries()) {
        let steps = 0;
        const countStep = () => {
            steps += 1;
        };
        const start = performance.now();
        const actual = fn(structuredClone(input), countStep);
        const ms = (performance.now() - start).toFixed(3);
        const ok = JSON.stringify(actual) === JSON.stringify(expected);

        if (ok) {
            passed += 1;
            table.push([i + 1, pc.green("PASS"), steps, ms]);
        } else {
            table.push([i + 1, pc.red("FAIL"), steps, ms]);
            failures.push({ test: i + 1, input, expected, actual });
        }
    }

    console.log(table.toString());

    for (const f of failures) {
        console.log(
            pc.red(`  Test ${f.test} details:\n`) +
                `    input:    ${JSON.stringify(f.input)}\n` +
                `    expected: ${JSON.stringify(f.expected)}\n` +
                `    actual:   ${JSON.stringify(f.actual)}`,
        );
    }

    const summaryColor = passed === cases.length ? pc.green : pc.yellow;
    console.log(summaryColor(`Result: ${passed}/${cases.length} passed`));

    if (passed !== cases.length) {
        process.exitCode = 1;
    }
}

/**
 * Compares multiple algorithm implementations using the same set of input samples:
 * checks whether their outputs match the first algorithm (`algorithms[0]`), and compares
 * the total number of steps, total execution time, and average execution time.
 * @param {string} title Comparison title.
 * @param {Array<AlgorithmEntry>} algorithms List of algorithms (the first entry is used as the baseline for `OK` / `DIFF` checks).
 * @param {Array<unknown>} samples Array of input data to run against each algorithm.
 * @returns {void}
 */
function compareAlgorithms(title, algorithms, samples) {
    console.log(`\n${pc.bold(pc.magenta(`=== Compare: ${title} ===`))}`);

    const table = new Table({
        head: [
            "Algorithm",
            "Check",
            "Total Steps",
            "Total Time (ms)",
            "Avg (ms)",
        ],
        colAligns: ["left", "center", "right", "right", "right"],
    });

    const baselineOutputs = samples.map((sample) => {
        const baseFn = algorithms[0].fn;
        return JSON.stringify(baseFn(structuredClone(sample), () => {}));
    });

    for (const { name, fn } of algorithms) {
        let totalSteps = 0;
        let totalMs = 0;
        let allMatch = true;

        for (let i = 0; i < samples.length; i += 1) {
            let steps = 0;
            const countStep = () => {
                steps += 1;
            };
            const cloned = structuredClone(samples[i]);
            const start = performance.now();
            const actual = fn(cloned, countStep);
            totalMs += performance.now() - start;
            totalSteps += steps;

            if (JSON.stringify(actual) !== baselineOutputs[i]) {
                allMatch = false;
            }
        }

        const avgMs = (totalMs / Math.max(1, samples.length)).toFixed(3);
        table.push([
            name,
            allMatch ? pc.green("OK") : pc.red("DIFF"),
            totalSteps,
            totalMs.toFixed(3),
            avgMs,
        ]);
    }

    console.log(table.toString());
}

module.exports = { runTests, compareAlgorithms };
