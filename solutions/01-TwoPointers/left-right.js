/*
 * Task 1.1.
 * Pair Sum in a Sorted Array
 *
 * Given an array of integers `nums` sorted in non-decreasing order and an integer `target`,
 * find the indices (i, j), where i < j, of two elements whose sum equals `target`
 * (or return null / [-1, -1] if no such pair exists).
 * It is guaranteed that there is at most one solution.
 *
 * My reasoning:
 * Since the array is sorted, we can solve this problem without using two nested loops.
 * Instead, we can take advantage of the properties of the array.
 * In this case, its sorted order.
 *
 * We need to return the indices of two numbers whose sum equals the given `target`.
 * One question: should we return the first pair we find? I'll assume yes.
 * What if no such pair exists? Then we return [-1, -1].
 *
 * Initial time and space complexity estimate:
 * Instead of O(n²), we can use two pointers and traverse the array in a single pass.
 * Based on my initial estimate, the complexity should be around n/2 or n.
 * As for space complexity, we only use two pointers, which means O(1) auxiliary space.
 *
 * Let's get started!
 */

const { createTracer } = require("../../tracer.js");
const { runTests } = require("../../runner.js");

const tracer1 = createTracer(true);

function twoPointers({ arr, target }, counterSteps) {
    let left = 0;
    let right = arr.length - 1;

    while (left < right) {
        counterSteps();
        const sum = arr[left] + arr[right];
        tracer1.snap(arr.toString(), { sum, target, left, right });

        if (sum === target) return [left, right];

        if (sum < target) {
            left++;
        } else if (sum > target) {
            right--;
        }
    }

    return [-1, -1];
}

const cases1 = [
    {
        input: { arr: [1, 4, 7, 12, 14, 16], target: 21 },
        expected: [2, 4],
    },
    {
        input: { arr: [1, 2, 3, 4], target: 99 },
        expected: [-1, -1],
    },
    {
        input: { arr: [5], target: 5 },
        expected: [-1, -1],
    },
    { input: { arr: [1, 4, 6, 8, 8, 2], target: 5 }, expected: [-1, -1] },
    { input: { arr: [35, 84, 88], target: 5 }, expected: [-1, -1] },
];

runTests("Two Pointers — Pair Sum", twoPointers, cases1);

tracer1.print();

/*
 * 1.2. Valid Palindrome (Alphanumeric Characters)
 *
 * Given a string `s`, determine whether it is a palindrome,
 * considering only alphanumeric characters and ignoring letter case.
 * An empty string or a string containing no alphanumeric characters
 * should be considered a palindrome.
 *
 * My thoughts:
 * We can check whether a string is a palindrome by starting two pointers
 * at opposite ends and moving them toward the middle.
 * They should meet in the middle. What if they don't?
 * In that case, we return false.
 *
 * Important edge cases to consider:
 * - Empty strings.
 * - Strings without letters or digits.
 * - Uppercase and lowercase letters.
 *
 */

const tracer2 = createTracer(true);

function palindrom(str, counterSteps) {
    if (!str.length) return true;

    const regex = /^[A-Za-z0-9]+$/;
    if (!str.match(regex)) return true;

    let left = 0;
    let right = str.length - 1;

    while (left < right) {
        counterSteps();

        tracer2.snap(str, { left: str[left], right: str[right] });

        if (str[left].toLowerCase() !== str[right].toLowerCase()) return false;

        left++;
        right--;
    }

    return true;
}

const cases2 = [
    {
        input: "palilap",
        expected: true,
    },
    {
        input: "asdpesa",
        expected: false,
    },
    {
        input: "HihrhIh",
        expected: true,
    },
    { input: "", expected: true },
    { input: "djse$4#5", expected: true },
    {
        input: "√×√§~√|",
        expected: true,
    },
    { input: "r32tyryt23r", expected: true },
    { input: "rrkdosn3174idjdnewo383ifhhdnwiruruehejeeieuu", expected: false },
];

runTests("Palindrome", palindrom, cases2);

tracer2.print();
