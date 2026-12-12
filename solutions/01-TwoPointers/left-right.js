/*
 * Задача 1.1.
 * Пара с заданной суммой в отсортированном массиве
 *
 * Дан отсортированный по неубыванию массив целых чисел nums и целое target. Найди индексы (i, j) (i < j) двух элементов, сумма которых равна target (или верни null / [-1, -1], если такой пары нет). Гарантируется не более одного решения.
 *
 * Рассужаю:
 * отсортированный массив значит мы можем решить не просто двумя циклами а используя свойства этого массива.
 * В данном случае, его возрастание.
 * Надо вернуть индексы чисел, если они в сумме дают задданное число target. Воспрос: только два первых числа? буду думать что да. если чисел нет? тогда [-1, -1].
 *
 * Предварительная оценка сложности.
 * Вместо n2 , мы можем взять два указателя и пройтись разово по массиву, тогда по моим прикидам сложность должна быть половине n, n/2, или n. А по памяти. 2 указателя это 2, то есть константная единица.
 * Приступаю!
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
    expected: [2, 4]
  },
  {
    input: { arr: [1, 2, 3, 4], target: 99 },
    expected: [-1, -1]
  },
  {
    input: { arr: [5], target: 5 },
    expected: [-1, -1]
  },
  { input: { arr: [1, 4, 6, 8, 8, 2], target: 5 }, expected: [-1, -1] },
  { input: { arr: [35, 84, 88], target: 5 }, expected: [-1, -1] }
];

runTests("Two Pointers — Pair Sum", twoPointers, cases1);

tracer1.print();

/*1.2. Проверка палиндрома (буквы и цифры)**            Дана строка `s`. Проверь, является ли она палиндромом, если учитывать только буквенно-цифровые символы и игнорировать регистр. Пустую строку или строку без букв/цифр считай палиндромом.
 *
 * Мысли: строку считаем палиндромом, пуская два указателя с разных сторон. Сходятся в середине, если не сойдутся, если нет? Допустим выкинем фолс.
 * Обязательно: Учет пустой строк, строк  без цифр и букв, и регистра.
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
    expected: true
  },
  {
    input: "asdpesa",
    expected: false
  },
  {
    input: "HihrhIh",
    expected: true
  },
  { input: "", expected: true },
  { input: "djse$4#5", expected: true },
  {
    input: "√×√§~√|",
    expected: true
  },
  { input: "r32tyryt23r", expected: true },
  { input: "rrkdosn3174idjdnewo383ifhhdnwiruruehejeeieuu", expected: false }
];

runTests("Palindrom", palindrom, cases2);

tracer2.print();
