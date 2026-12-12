const { compareAlgorithms } = require("../../runner");

function linearSearch(arr, target, step = () => {}) {
    for (let i = 0; i < arr.length; i += 1) {
        step();
        if (arr[i] === target) return i;
    }
    return -1;
}

function binarySearch(arr, target, step = () => {}) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        step();
        const mid = left + Math.floor((right - left) / 2);
        if (arr[mid] === target) return mid;
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}

const sortedArr = Array.from({ length: 1000 }, (_, i) => i * 2);
const samples = [
    { arr: sortedArr, target: 0 },
    { arr: sortedArr, target: 512 },
    { arr: sortedArr, target: 1998 },
    { arr: sortedArr, target: 1999 },
];

compareAlgorithms(
    "Search on 1000 sorted items",
    [
        {
            name: "Linear Search",
            fn: ({ arr, target }, step) => linearSearch(arr, target, step),
        },
        {
            name: "Binary Search",
            fn: ({ arr, target }, step) => binarySearch(arr, target, step),
        },
    ],
    samples,
);
