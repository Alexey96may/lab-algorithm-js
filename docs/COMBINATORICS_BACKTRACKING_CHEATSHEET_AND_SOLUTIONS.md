# Перебор комбинаций и комбинаторика — Шпаргалка, Big O и решения (JavaScript)

## Карта подходов

1. **Брутфорс (Brute Force):**
   - Прямой перебор всех кандидатов/состояний (вложенные циклы, битовые маски `1 << n`).
   - Хорош на малых n или как эталон для проверки быстрых решений на тестах.
2. **Backtracking (поиск с возвратом):**
   - Строим решение шаг за шагом (`choose -> explore -> unchoose`), откатывая выбор (`pop()` / снятие флага) при возврате вверх по дереву рекурсии.
   - Ключ к скорости — **отсечение (pruning)**: сортировка входа, пропуск одинаковых элементов на одном уровне глубины, выход при превышении целевой суммы (`remain < 0`) или нарушении инварианта (`close > open`).
3. **Комбинаторика:**
   - Считает количество исходов или прыгает к нужному объекту напрямую через формулы/факториалы/лексикографический порядок без полного перебора.
   - В JavaScript при росте n быстро наступает переполнение `Number.MAX_SAFE_INTEGER` (9007199254740991) — для точных комбинаторных подсчётов используй `BigInt`.

## Сложность (Big O)
- **Подмножества:** O(2^n * n) (есть 2^n подмножеств, каждое копируется/формируется за O(n)).
- **Перестановки:** O(n! * n).
- **Сочетания C(n, k):** число комбинаций равно `n! / (k! * (n - k)!)`, время построения одной комбинации O(k).
- **Next Permutation:** время O(n), память O(1).
- **K-я перестановка через факториал:** время O(n^2) (из-за удаления элемента из массива доступных цифр) или O(n log n) со структурой, память O(n).

---

## Решения

### Раздел 1. Брутфорс и базовый перебор

#### 1.1. Поиск уникальных троек с заданной суммой (брутфорс + дедупликация)
- Идея: сортируем массив, перебираем тройки индексов i < j < k и отсекаем дубликаты на каждом уровне.
- Сложность: время O(n^3), память O(1) без учёта ответа (O(n) при сортировке копии).

    function threeSumBruteForce(nums, target = 0) {
      const arr = [...nums].sort((a, b) => a - b);
      const res = [];
      const n = arr.length;

      for (let i = 0; i < n - 2; i++) {
        if (i > 0 && arr[i] === arr[i - 1]) continue;
        for (let j = i + 1; j < n - 1; j++) {
          if (j > i + 1 && arr[j] === arr[j - 1]) continue;
          for (let k = j + 1; k < n; k++) {
            if (k > j + 1 && arr[k] === arr[k - 1]) continue;
            if (arr[i] + arr[j] + arr[k] === target) {
              res.push([arr[i], arr[j], arr[k]]);
            }
          }
        }
      }
      return res;
    }

#### 1.2. Все подмножества через битовую маску
- Идея: для n элементов существует 2^n масок (0 .. (1 << n) - 1). Если в маске установлен бит j ((mask & (1 << j)) !== 0), включаем arr[j] в текущее подмножество.
- Сложность: время O(n * 2^n), память O(n * 2^n).

    function subsetsBitmask(arr) {
      const n = arr.length;
      const total = 1 << n;
      const out = [];

      for (let mask = 0; mask < total; mask++) {
        const subset = [];
        for (let bit = 0; bit < n; bit++) {
          if ((mask & (1 << bit)) !== 0) {
            subset.push(arr[bit]);
          }
        }
        out.push(subset);
      }
      return out;
    }

#### 1.3. Оценка размеров комбинаторных пространств (BigInt)
- Идея: вычисляем факториал, размещения, сочетания и степени на BigInt, чтобы безопасно оценивать масштаб перебора до запуска рекурсии.
- Сложность: время O(n) или O(k), память O(1).

    function factorialBig(n) {
      let res = 1n;
      for (let i = 2n; i <= BigInt(n); i++) res *= i;
      return res;
    }

    function combinationsBig(n, k) {
      if (k < 0 || k > n) return 0n;
      const r = Math.min(k, n - k);
      let num = 1n;
      let den = 1n;
      for (let i = 1n; i <= BigInt(r); i++) {
        num *= BigInt(n) - i + 1n;
        den *= i;
      }
      return num / den;
    }

    function searchSpaceSummary(n, k) {
      return {
        subsetsCount: 1n << BigInt(n),
        permutationsCount: factorialBig(n),
        combinationsCount: combinationsBig(n, k),
        tuplesWithReplacement: BigInt(n) ** BigInt(k),
      };
    }

---

### Раздел 2. Backtracking

#### 2.1. Все уникальные подмножества (с дубликатами во входе)
- Идея: сортируем массив. На каждом шаге рекурсии с индекса start добавляем текущий путь path в ответ, затем для i от start до n - 1 пропускаем дубликаты на том же уровне (if (i > start && arr[i] === arr[i - 1]) continue), делаем push, рекурсию и pop.
- Сложность: время O(n * 2^n), память O(n) на стек вызовов + результат.

    function subsetsWithDup(nums) {
      const arr = [...nums].sort((a, b) => a - b);
      const res = [];
      const path = [];

      function backtrack(start) {
        res.push([...path]);
        for (let i = start; i < arr.length; i++) {
          if (i > start && arr[i] === arr[i - 1]) continue;
          path.push(arr[i]);
          backtrack(i + 1);
          path.pop();
        }
      }

      backtrack(0);
      return res;
    }

#### 2.2. Все уникальные перестановки массива
- Идея: сортируем массив и держим булев массив used. На каждом шаге перебираем индексы: пропускаем уже использованные и пропускаем одинаковые элементы, если предыдущий такой же ещё не использован в текущей ветке (if (used[i] || (i > 0 && arr[i] === arr[i - 1] && !used[i - 1])) continue).
- Сложность: время O(n * n!), память O(n) + результат.

    function permuteUnique(nums) {
      const arr = [...nums].sort((a, b) => a - b);
      const used = new Array(arr.length).fill(false);
      const res = [];
      const path = [];

      function backtrack() {
        if (path.length === arr.length) {
          res.push([...path]);
          return;
        }
        for (let i = 0; i < arr.length; i++) {
          if (used[i]) continue;
          if (i > 0 && arr[i] === arr[i - 1] && !used[i - 1]) continue;

          used[i] = true;
          path.push(arr[i]);
          backtrack();
          path.pop();
          used[i] = false;
        }
      }

      backtrack();
      return res;
    }

#### 2.3. Комбинации с заданной суммой (с повторениями и без повторений)
- Идея: сортируем кандидатов. В варианте с повторениями передаём в рекурсию тот же индекс i (можно взять arr[i] ещё раз). В варианте без повторений и с дубликатами передаём i + 1 и отсекаем повторы на одном уровне (if (i > start && arr[i] === arr[i - 1]) continue). Если remain < 0 — ветвь обрываем.
- Сложность: экспоненциальная в худшем случае, но резко ускоряется сортировкой и отсечением по остатку суммы.

    function combinationSumRepeatable(candidates, target) {
      const arr = [...candidates].sort((a, b) => a - b);
      const res = [];
      const path = [];

      function dfs(start, remain) {
        if (remain === 0) {
          res.push([...path]);
          return;
        }
        for (let i = start; i < arr.length; i++) {
          if (arr[i] > remain) break;
          path.push(arr[i]);
          dfs(i, remain - arr[i]);
          path.pop();
        }
      }

      dfs(0, target);
      return res;
    }

    function combinationSumUnique(candidates, target) {
      const arr = [...candidates].sort((a, b) => a - b);
      const res = [];
      const path = [];

      function dfs(start, remain) {
        if (remain === 0) {
          res.push([...path]);
          return;
        }
        for (let i = start; i < arr.length; i++) {
          if (i > start && arr[i] === arr[i - 1]) continue;
          if (arr[i] > remain) break;
          path.push(arr[i]);
          dfs(i + 1, remain - arr[i]);
          path.pop();
        }
      }

      dfs(0, target);
      return res;
    }

#### 2.4. Генерация правильных скобочных последовательностей с отсечением
- Идея: всего нужно по n открывающих '(' и закрывающих ')'. Добавляем '(', если open < n; добавляем ')', если close < open. Когда длина строки равна 2 * n, сохраняем ответ.
- Сложность: время O(C_n * n), где C_n — n-е число Каталана (~ 4^n / (n^(3/2) * sqrt(pi))).

    function generateParentheses(n) {
      if (n <= 0) return [];
      const res = [];

      function backtrack(cur, open, close) {
        if (cur.length === n * 2) {
          res.push(cur);
          return;
        }
        if (open < n) {
          backtrack(cur + '(', open + 1, close);
        }
        if (close < open) {
          backtrack(cur + ')', open, close + 1);
        }
      }

      backtrack('', 0, 0);
      return res;
    }

---

### Раздел 3. Комбинаторика на JavaScript

#### 3.1. C(n, k) и треугольник Паскаля на BigInt
- Идея: в треугольнике Паскаля каждый внутренний элемент row[j] равен prevRow[j - 1] + prevRow[j], а края равны 1n. Отдельно C(n, k) считается через произведение с делением на BigInt.
- Сложность: треугольник Паскаля — O(m^2) по времени и памяти; C(n, k) — O(min(k, n - k)).

    function pascalTriangleBig(numRows) {
      if (numRows <= 0) return [];
      const tri = [[1n]];

      for (let r = 1; r < numRows; r++) {
        const prev = tri[r - 1];
        const row = new Array(r + 1).fill(1n);
        for (let c = 1; c < r; c++) {
          row[c] = prev[c - 1] + prev[c];
        }
        tri.push(row);
      }
      return tri;
    }

    function nCrBig(n, k) {
      if (k < 0 || k > n) return 0n;
      const r = Math.min(k, n - k);
      let res = 1n;
      for (let i = 1; i <= r; i++) {
        res = (res * BigInt(n - r + i)) / BigInt(i);
      }
      return res;
    }

#### 3.2. Следующая перестановка на месте (Next Permutation)
- Идея:
  1. Идём справа налево и ищем первый индекс pivot, где nums[pivot] < nums[pivot + 1].
  2. Если такого нет, весь массив невозрастающий — разворачиваем весь массив и возвращаем.
  3. Иначе справа от pivot ищем самый правый элемент nums[j] > nums[pivot], меняем их местами и разворачиваем суффикс от pivot + 1 до конца.
- Сложность: время O(n), память O(1).

    function nextPermutation(nums) {
      const n = nums.length;
      let pivot = -1;

      for (let i = n - 2; i >= 0; i--) {
        if (nums[i] < nums[i + 1]) {
          pivot = i;
          break;
        }
      }

      if (pivot === -1) {
        nums.reverse();
        return nums;
      }

      let swapIdx = n - 1;
      while (swapIdx > pivot && nums[swapIdx] <= nums[pivot]) {
        swapIdx--;
      }

      [nums[pivot], nums[swapIdx]] = [nums[swapIdx], nums[pivot]];

      let left = pivot + 1;
      let right = n - 1;
      while (left < right) {
        [nums[left], nums[right]] = [nums[right], nums[left]];
        left++;
        right--;
      }

      return nums;
    }

#### 3.3. K-я перестановка из n элементов (1-based)
- Идея: для n чисел в каждом блоке первой цифры ровно (n - 1)! перестановок. Переводим 0-based индекс idx = k - 1 через деление на (i - 1)!: на каждом шаге выбираем цифру с индексом Math.floor(idx / fact), удаляем её из списка оставшихся цифр и обновляем idx %= fact.
- Сложность: время O(n^2), память O(n).

    function getKthPermutation(n, k) {
      const digits = [];
      const fact = new Array(n + 1).fill(1);

      for (let i = 1; i <= n; i++) {
        digits.push(String(i));
        fact[i] = fact[i - 1] * i;
      }

      let idx = k - 1;
      let ans = '';

      for (let rem = n; rem >= 1; rem--) {
        const blockSize = fact[rem - 1];
        const pick = Math.floor(idx / blockSize);
        ans += digits[pick];
        digits.splice(pick, 1);
        idx %= blockSize;
      }

      return ans;
    }

#### 3.4. Числа Каталана C_n
- Идея: C_0 = 1n, а следующее число Каталана выражается через предыдущее: C_{i} = C_{i-1} * 2 * (2*i - 1) / (i + 1). Число C_n равно числу правильных скобочных последовательностей из n пар скобок и числу различных бинарных деревьев поиска с n узлами.
- Сложность: время O(n), память O(1).

    function catalanBig(n) {
      if (n < 0) return 0n;
      let c = 1n;
      for (let i = 1; i <= n; i++) {
        c = (c * 2n * (2n * BigInt(i) - 1n)) / (BigInt(i) + 1n);
      }
      return c;
    }
