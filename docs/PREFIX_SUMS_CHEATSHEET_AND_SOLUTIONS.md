# Префиксный массив (Prefix Sums) — Шпаргалка, Big O и решения (JavaScript)

## Основные идеи

1. **Массив сумм (prefix):**
   - Удобнее делать prefix длины n + 1 с prefix[0] = 0: тогда prefix[i] — сумма первых i элементов nums[0..i - 1].
   - Сумма на полуинтервале [L, R] (включительно) равна prefix[R + 1] - prefix[L] за O(1).
   - Для двумерной матрицы удобно делать (m + 1) x (n + 1) с нулевой рамкой сверху и слева — тогда формула прямоугольника не требует отдельных проверок границ.
2. **Бегущий префикс (running sum + Map/Set):**
   - Вместо хранения всего массива сумм ведём текущую сумму curSum в одном проходе.
   - Сумма подмассива (i..j] равна curSum(j) - curSum(i). Значит, условие curSum(j) - prevSum = k эквивалентно поиску ранее встреченной суммы prevSum = curSum - k в Map.
   - Для баланса 0 и 1 заменяем 0 на -1: равное число нулей и единиц означает нулевую разность сумм (curSum(j) = curSum(i)).

## Сложность (Big O)
- **Построение массива префиксных сумм:** время O(n) (или O(m * n) для матрицы), память O(n) (или O(m * n)).
- **Запрос суммы / подсчёта на отрезке по готовому массиву:** время O(1), память O(1).
- **Бегущий префикс с Map:** время O(n), память O(n).

---

## Решения

### Раздел 1. Массив сумм

#### 1.1. Массив префиксных сумм и сумма на отрезке [L, R]
- Идея: prefix[0] = 0, далее prefix[i + 1] = prefix[i] + nums[i]. Сумма на [L, R] вычисляется как prefix[R + 1] - prefix[L].
- Сложность: построение O(n), запрос O(1), память O(n).

    function buildPrefixSum(nums) {
      const prefix = new Array(nums.length + 1).fill(0);
      for (let i = 0; i < nums.length; i++) {
        prefix[i + 1] = prefix[i] + nums[i];
      }
      return prefix;
    }

    function rangeSum(prefix, L, R) {
      if (L < 0 || R >= prefix.length - 1 || L > R) return 0;
      return prefix[R + 1] - prefix[L];
    }

#### 1.2. Количество элементов на отрезке по условию
- Идея: строим префиксный массив индикаторов (1 если элемент подходит под условие, иначе 0). Для [L, R] ответ равен prefix[R + 1] - prefix[L].
- Сложность: построение O(n), запрос O(1), память O(n).

    function buildConditionPrefix(nums, predicate) {
      const prefix = new Array(nums.length + 1).fill(0);
      for (let i = 0; i < nums.length; i++) {
        prefix[i + 1] = prefix[i] + (predicate(nums[i], i) ? 1 : 0);
      }
      return prefix;
    }

    function countInRange(prefix, L, R) {
      if (L < 0 || R >= prefix.length - 1 || L > R) return 0;
      return prefix[R + 1] - prefix[L];
    }

#### 1.3. Двумерный массив префиксных сумм
- Идея: pref[r + 1][c + 1] = matrix[r][c] + pref[r][c + 1] + pref[r + 1][c] - pref[r][c]. Сумма прямоугольника (r1..r2, c1..c2) равна pref[r2 + 1][c2 + 1] - pref[r1][c2 + 1] - pref[r2 + 1][c1] + pref[r1][c1].
- Сложность: построение O(m * n), запрос O(1), память O(m * n).

    function buildMatrixPrefix(matrix) {
      const m = matrix.length;
      const n = m > 0 ? matrix[0].length : 0;
      const pref = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          pref[r + 1][c + 1] =
            matrix[r][c] +
            pref[r][c + 1] +
            pref[r + 1][c] -
            pref[r][c];
        }
      }
      return pref;
    }

    function submatrixSum(pref, r1, c1, r2, c2) {
      return (
        pref[r2 + 1][c2 + 1] -
        pref[r1][c2 + 1] -
        pref[r2 + 1][c1] +
        pref[r1][c1]
      );
    }

---

### Раздел 2. Бегущий префикс

#### 2.1. Количество подмассивов с суммой k
- Идея: храним в Map количество встреченных значений бегущей суммы, изначально { 0 => 1 }. На каждом шаге curSum += x, прибавляем к ответу freq.get(curSum - k) || 0 и увеличиваем счётчик curSum в Map.
- Сложность: время O(n), память O(n).

    function subarraySumCount(nums, k) {
      const freq = new Map();
      freq.set(0, 1);

      let curSum = 0;
      let count = 0;

      for (let i = 0; i < nums.length; i++) {
        curSum += nums[i];
        const need = curSum - k;
        if (freq.has(need)) {
          count += freq.get(need);
        }
        freq.set(curSum, (freq.get(curSum) || 0) + 1);
      }

      return count;
    }

#### 2.2. Наибольшая длина подмассива с суммой k
- Идея: храним в Map первый (самый ранний) индекс, на котором встретилось значение бегущей суммы, изначально 0 => -1. Если curSum - k есть в Map, обновляем максимум длины i - firstIdx.get(curSum - k). Новый curSum кладём в Map только если его ещё нет.
- Сложность: время O(n), память O(n).

    function longestSubarraySumK(nums, k) {
      const firstIndex = new Map();
      firstIndex.set(0, -1);

      let curSum = 0;
      let maxLen = 0;

      for (let i = 0; i < nums.length; i++) {
        curSum += nums[i];
        const need = curSum - k;
        if (firstIndex.has(need)) {
          const len = i - firstIndex.get(need);
          if (len > maxLen) maxLen = len;
        }
        if (!firstIndex.has(curSum)) {
          firstIndex.set(curSum, i);
        }
      }

      return maxLen;
    }

#### 2.3. Наибольший подмассив с равным числом 0 и 1
- Идея: превращаем 0 в -1 и 1 в +1, накапливаем бегущую сумму curSum. Когда curSum снова встречается на индексе prevIdx, на отрезке (prevIdx..i] сумма равна 0, значит 0 и 1 поровну. Запоминаем первый индекс каждого curSum.
- Сложность: время O(n), память O(n).

    function findMaxBalancedSubarray(nums) {
      const firstIndex = new Map();
      firstIndex.set(0, -1);

      let curSum = 0;
      let maxLen = 0;

      for (let i = 0; i < nums.length; i++) {
        curSum += nums[i] === 0 ? -1 : 1;
        if (firstIndex.has(curSum)) {
          const len = i - firstIndex.get(curSum);
          if (len > maxLen) maxLen = len;
        } else {
          firstIndex.set(curSum, i);
        }
      }

      return maxLen;
    }
