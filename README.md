# lab-algorithm-js

![Node.js](https://img.shields.io/badge/Node.js-CommonJS-green)
![Platform](https://img.shields.io/badge/Platform-CLI-blue)
![Status](https://img.shields.io/badge/Status-In%20Progress-orange)

A console-based JavaScript algorithms and data structures learning lab.

This project is a hands-on environment for solving algorithmic problems, exploring common patterns, understanding Big O complexity, and comparing different approaches.

All solutions run directly in the terminal (CLI), providing test results, execution statistics, and step-by-step algorithm tracing.

The goal is not just to solve problems, but to understand how algorithms work, analyze their performance, and observe their execution.

## Getting Started

### Requirements

- Node.js
- npm

### Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd algo-lab
npm install
```

## Running Solutions

Each solution is a standalone JavaScript file that can be executed directly in the terminal using Node.js.

```bash
node path/to/solution.js
```

Results are displayed directly in the console, including:

- Test results (PASS / FAIL).
- Number of algorithm steps.
- Execution time.
- Algorithm execution traces.
- Performance comparisons between implementations.

### Running the Lab

The project includes a central entry point (`main.js`) that automatically discovers and runs all JavaScript solution files inside the `solutions/` directory and its subdirectories.

Run the entire lab with:

```bash
npm test
```

**How it works:**

- Recursively searches the `solutions/` directory for `.js` files.
- Runs each solution in a separate Node.js process.
- Executes solutions sequentially.
- Displays each solution's console output.
- Reports the total number of executed files and their results.
- Exits with a non-zero status if any solution fails.

If the `solutions/` directory does not exist or contains no JavaScript files, the runner displays an informational message and exits without an error.

You can also run an individual solution directly:

```bash
node solutions/two-pointers/pair-sum.js
```

## Project Utilities

The project includes two helper utilities for testing, debugging, and analyzing algorithms.

### 1. Test Runner (`runner.js`)

Provides two main functions:

- `runTests()` — runs test cases, checks actual results against expected results, counts algorithm steps, and measures execution time.
- `compareAlgorithms()` — compares multiple algorithm implementations using the same input samples.

Example:

```js
const { runTests } = require("./runner.js");

function sum({ a, b }, countStep) {
    countStep();
    return a + b;
}

const cases = [
    { input: { a: 2, b: 3 }, expected: 5 },
    { input: { a: 10, b: 5 }, expected: 15 },
    { input: { a: 1, b: 1 }, expected: 2 },
];

runTests("Sum", sum, cases);
```

### 2. Execution Tracer (`tracer.js`)

Provides `createTracer()` for recording and displaying algorithm execution snapshots.

Main methods:

- `snap(label, state)` — records a snapshot of the current algorithm state.
- `print(limit)` — prints recorded snapshots to the console.
- `frames` — provides access to all recorded snapshots.

Example:

```js
const { createTracer } = require("./tracer.js");

const tracer = createTracer(true);

function findTarget(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        tracer.snap(`Checking index ${i}`, {
            current: nums[i],
            target,
            index: i,
        });

        if (nums[i] === target) return i;
    }

    return -1;
}

findTarget([3, 7, 2, 9], 2);

tracer.print();
```

Pass `false` to `createTracer(false)` to disable tracing.

### 3. Using Both Utilities Together

The test runner and tracer can be used together to verify an algorithm while tracking its execution.

```js
const { createTracer } = require("./tracer.js");
const { runTests } = require("./runner.js");

const tracer = createTracer(true);

function findTarget({ nums, target }, countStep) {
    for (let i = 0; i < nums.length; i++) {
        countStep();

        tracer.snap(`Index ${i}`, {
            current: nums[i],
            target,
        });

        if (nums[i] === target) return i;
    }

    return -1;
}

const cases = [
    {
        input: { nums: [1, 3, 5, 7], target: 5 },
        expected: 2,
    },
    {
        input: { nums: [2, 4, 6], target: 3 },
        expected: -1,
    },
];

runTests("Find Target", findTarget, cases);

tracer.print();
```

### 4. Comparing Algorithm Implementations

Use `compareAlgorithms()` to compare different approaches to solving the same problem.

```js
const { compareAlgorithms } = require("./runner.js");

const algorithms = [
    {
        name: "Linear Search",
        fn: (nums, countStep) => {
            for (let i = 0; i < nums.length; i++) {
                countStep();
                if (nums[i] === 7) return i;
            }
            return -1;
        },
    },
    {
        name: "Another Approach",
        fn: (nums, countStep) => {
            for (let i = 0; i < nums.length; i++) {
                countStep();
                if (nums[i] === 7) return i;
            }
            return -1;
        },
    },
];

const samples = [
    [1, 3, 5, 7, 9],
    [2, 4, 6, 8, 10],
];

compareAlgorithms("Search Comparison", algorithms, samples);
```

The comparison table displays:

- **Check** — whether the implementation produces the same results as the baseline algorithm.
- **Total Steps** — total number of counted operations.
- **Total Time** — cumulative execution time.
- **Avg** — average execution time per input sample.

The first algorithm in the array is used as the baseline.

## Algorithm Patterns

The repository is organized around common algorithmic patterns and problem-solving techniques.

Current topics include:

- **Two Pointers** — opposite pointers, fast and slow pointers, and independent pointers.
- **Sliding Window** — fixed-size and dynamic-size windows.

More topics and problem sets will be added as the lab evolves.

## Learning Goals

- Practice common algorithmic patterns.
- Understand time and space complexity (Big O).
- Compare different algorithm implementations.
- Analyze algorithm performance.
- Develop systematic problem-solving skills.

## Tech Stack

- JavaScript (Node.js)
- CommonJS modules
- `cli-table3` — console result tables.
- `picocolors` — colored console output.
- `structuredClone` — cloning test inputs and recorded states.

---

_An ongoing personal project for learning algorithms, experimenting with approaches, and improving problem-solving skills._
