const { compareAlgorithms } = require("../../runner");

function bubbleSort(arr, step = () => {}) {
    const a = arr.slice();
    const n = a.length;

    for (let i = 0; i < n - 1; i += 1) {
        let swapped = false;
        for (let j = 0; j < n - 1 - i; j += 1) {
            step();
            if (a[j] > a[j + 1]) {
                const tmp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }

    return a;
}

function insertionSort(arr, step = () => {}) {
    const a = arr.slice();

    for (let i = 1; i < a.length; i += 1) {
        const key = a[i];
        let j = i - 1;

        while (j >= 0) {
            step();
            if (a[j] > key) {
                a[j + 1] = a[j];
                j -= 1;
            } else {
                break;
            }
        }
        a[j + 1] = key;
    }

    return a;
}

function mergeSort(arr, step = () => {}) {
    if (arr.length <= 1) return arr.slice();

    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid), step);
    const right = mergeSort(arr.slice(mid), step);

    const merged = [];
    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {
        step();
        if (left[i] <= right[j]) {
            merged.push(left[i]);
            i += 1;
        } else {
            merged.push(right[j]);
            j += 1;
        }
    }

    while (i < left.length) {
        step();
        merged.push(left[i]);
        i += 1;
    }

    while (j < right.length) {
        step();
        merged.push(right[j]);
        j += 1;
    }

    return merged;
}

function makeRandomArray(size, seed = 42) {
    let state = seed >>> 0;
    const next = () => {
        state = (1664525 * state + 1013904223) >>> 0;
        return state / 0xffffffff;
    };
    return Array.from({ length: size }, () => Math.floor(next() * size * 2));
}

const size = 250;
const samples = [
    makeRandomArray(size, 101),
    Array.from({ length: size }, (_, i) => i),
    Array.from({ length: size }, (_, i) => size - i),
    Array.from({ length: size }, (_, i) => i % 15),
];

compareAlgorithms(
    `Sorting (${size} items: random, sorted, reverse, duplicates)`,
    [
        { name: "Bubble Sort", fn: (arr, step) => bubbleSort(arr, step) },
        { name: "Insertion Sort", fn: (arr, step) => insertionSort(arr, step) },
        { name: "Merge Sort", fn: (arr, step) => mergeSort(arr, step) },
    ],
    samples,
);
