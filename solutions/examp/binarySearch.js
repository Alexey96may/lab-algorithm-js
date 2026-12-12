const { runTests } = require("../../runner");
const { createTracer } = require("../../tracer");

function binarySearch(arr, target, step = () => {}, trace = null) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        step();
        const mid = left + Math.floor((right - left) / 2);
        if (trace)
            trace.snap("probe", { left, mid, right, val: arr[mid], target });

        if (arr[mid] === target) return mid;
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}

runTests(
    "Binary Search",
    ({ arr, target }, step) => binarySearch(arr, target, step),
    [
        { input: { arr: [1, 3, 5, 7, 9, 11, 13], target: 11 }, expected: 5 },
        { input: { arr: [1, 3, 5, 7, 9, 11, 13], target: 4 }, expected: -1 },
        { input: { arr: [], target: 5 }, expected: -1 },
        { input: { arr: [42], target: 42 }, expected: 0 },
    ],
);

const demoTrace = createTracer(true);
const idx = binarySearch([1, 3, 5, 7, 9, 11, 13], 11, () => {}, demoTrace);
console.log("\nDemo search index: [1, 3, 5, 7, 9, 11, 13]", idx);
demoTrace.print();
