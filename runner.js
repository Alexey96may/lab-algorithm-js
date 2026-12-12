
const Table = require("cli-table3");
const pc = require("picocolors");

/**
 * @typedef {Object} TestCase
 * @property {unknown} input Входные данные для функции (клонируются через `structuredClone` перед каждым вызовом).
 * @property {unknown} expected Ожидаемый результат выполнения функции (сравнивается через `JSON.stringify`).
 */

/**
 * @typedef {Object} AlgorithmEntry
 * @property {string} name Название алгоритма или подхода для отображения в таблице сравнения.
 * @property {(input: unknown, countStep: () => void) => unknown} fn Тестируемая функция алгоритма.
 */

/**
 * Запускает набор тест-кейсов для функции алгоритма, измеряет число шагов и время выполнения,
 * а затем выводит таблицу результатов и детали упавших тестов в консоль.
 * @param {string} name Название набора тестов или проверяемого алгоритма.
 * @param {(input: unknown, countStep: () => void) => unknown} fn Функция алгоритма; вторым аргументом получает счётчик шагов `countStep()`.
 * @param {Array<TestCase>} cases Массив тест-кейсов с полями `input` и `expected`.
 * @returns {void}
 */
function runTests(name, fn, cases) {
  console.log(`\n${pc.bold(pc.cyan(`=== ${name} ===`))}`);
  let passed = 0;

  const table = new Table({
    head: ["#", "Status", "Steps", "Time (ms)"],
    colAligns: ["right", "center", "right", "right"]
  });

  const failures = [];

  for (const [i, { input, expected }] of cases.entries()) {
    let steps = 0;
    const countStep = () => { steps += 1; };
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
      `    actual:   ${JSON.stringify(f.actual)}`
    );
  }

  const summaryColor = passed === cases.length ? pc.green : pc.yellow;
  console.log(summaryColor(`Result: ${passed}/${cases.length} passed`));
}

/**
 * Сравнивает несколько реализаций алгоритма на одинаковом наборе входных сэмплов:
 * проверяет совпадение вывода с первым алгоритмом (`algorithms[0]`), суммарное число шагов
 * и суммарное/среднее время выполнения.
 * @param {string} title Заголовок сравнения.
 * @param {Array<AlgorithmEntry>} algorithms Список алгоритмов (первый элемент используется как эталон для проверки `OK` / `DIFF`).
 * @param {Array<unknown>} samples Массив входных данных для прогона каждого алгоритма.
 * @returns {void}
 */
function compareAlgorithms(title, algorithms, samples) {
  console.log(`\n${pc.bold(pc.magenta(`=== Compare: ${title} ===`))}`);

  const table = new Table({
    head: ["Algorithm", "Check", "Total Steps", "Total Time (ms)", "Avg (ms)"],
    colAligns: ["left", "center", "right", "right", "right"]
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
      const countStep = () => { steps += 1; };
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
      avgMs
    ]);
  }

  console.log(table.toString());
}

module.exports = { runTests, compareAlgorithms };
