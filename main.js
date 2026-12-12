const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

/**
 * Recursively finds all JavaScript files in a directory.
 * @param {string} directory Directory to search.
 * @returns {string[]} Absolute paths to JavaScript files.
 */
function findJavaScriptFiles(directory) {
    const files = [];

    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...findJavaScriptFiles(fullPath));
        } else if (entry.isFile() && entry.name.endsWith(".js")) {
            files.push(fullPath);
        }
    }

    return files.sort((a, b) => a.localeCompare(b));
}

/**
 * Runs all JavaScript solution files found in the solutions directory.
 * Each solution is executed in a separate Node.js process.
 * @returns {void}
 */
function runSolutions() {
    const solutionsDir = path.join(__dirname, "solutions");

    console.log("\n=== JavaScript Algorithms Lab ===");

    if (
        !fs.existsSync(solutionsDir) ||
        !fs.statSync(solutionsDir).isDirectory()
    ) {
        console.log("No solutions directory found. Nothing to run.");
        return;
    }

    const files = findJavaScriptFiles(solutionsDir);

    if (files.length === 0) {
        console.log("No JavaScript solution files found. Nothing to run.");
        return;
    }

    console.log(`Found ${files.length} solution file(s).\n`);

    let passed = 0;
    let failed = 0;

    for (const file of files) {
        const relativePath = path.relative(__dirname, file);

        console.log(`\n--- Running: ${relativePath} ---`);

        const result = spawnSync(process.execPath, [file], {
            stdio: "inherit",
        });

        if (result.error) {
            failed += 1;
            console.error(
                `Failed to start ${relativePath}:`,
                result.error.message,
            );
        } else if (result.status === 0) {
            passed += 1;
        } else {
            failed += 1;
            console.error(
                `\n${relativePath} exited with ${
                    result.signal
                        ? `signal ${result.signal}`
                        : `code ${result.status}`
                }.`,
            );
        }
    }

    console.log("\n=== Execution Summary ===");
    console.log(`Total:  ${files.length}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);

    if (failed > 0) {
        process.exitCode = 1;
    }
}

if (require.main === module) {
    runSolutions();
}

module.exports = { runSolutions, findJavaScriptFiles };
