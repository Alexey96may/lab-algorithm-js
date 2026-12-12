# Разностный массив — Шпаргалка, Big O и решения (JavaScript)

## Как работает разностный массив

1. **Инвариант `diff`:**
   - Для массива `arr` длины `n` определяем `diff` длины `n` (или `n + 1` как буфер для правой границы):
     `diff[0] = arr[0]`, а при `i >= 1`: `diff[i] = arr[i] - arr[i - 1]`.
   - Тогда `arr[i]` — это префиксная сумма `diff[0] + diff[1] + ... + diff[i]`.
2. **Обновление отрезка `[l, r]` на `val` за `O(1)`:**
   - Прибавляем `val` в левой границе: `diff[l] += val`.
   - Компенсируем сразу после правой границы: если `r + 1 < diff.length`, делаем `diff[r + 1] -= val`.
   - При взятии префиксной суммы вклад `+val` появится начиная с `l` и исчезнет начиная с `r + 1`.
3. **Границы и частые ловушки:**
   - Всегда проверяй, включительная ли правая граница (`[l, r]` -> вычитаем в `r + 1`) или полуинтервал (`[l, r)` -> вычитаем в `r`).
   - При больших координатах (например, координаты до `10^9`, но мало интервалов) массив размера `maxCoord` не влезает в память — в таком случае переходят к сжатию координат или sweep-line (события `+val` в `L` и `-val` в `R + 1`).

## Сложность (Big O)
- **Построение `diff` / восстановление из `diff`:** время `O(n)`, память `O(n)`.
- **Одно обновление отрезка `[l, r]`:** время `O(1)`, память `O(1)`.
- **`Q` обновлений отрезков с последующим восстановлением:** время `O(n + Q)`, память `O(n)`.
- **2D разностная матрица (`m x n`, `Q` запросов):** время `O(m * n + Q)`, память `O(m * n)`.

---

## Решения

### Раздел 1. Базовая модель разностного массива на JS

#### 1.1. Построение `diff`, `addRange` и восстановление массива
- Идея: собираем `diff` по разностям соседних элементов; `addRange(diff, l, r, val)` меняет только две точки (`l` и `r + 1`); `buildFromDiff` восстанавливает массив накопительной суммой.
- Сложность: построение/восстановление `O(n)`, `addRange` — `O(1)`, память `O(n)`.

    function createDifferenceArray(arr) {
      const n = arr.length;
      if (n === 0) return [];
      const diff = new Array(n);
      diff[0] = arr[0];
      for (let i = 1; i < n; i++) {
        diff[i] = arr[i] - arr[i - 1];
      }
      return diff;
    }

    function addRangeDiff(diff, l, r, val) {
      const n = diff.length;
      if (n === 0 || l > r || r < 0 || l >= n) return;
      const left = Math.max(0, l);
      const right = Math.min(n - 1, r);

      diff[left] += val;
      if (right + 1 < n) {
        diff[right + 1] -= val;
      }
    }

    function buildFromDiff(diff) {
      const n = diff.length;
      if (n === 0) return [];
      const res = new Array(n);
      let running = 0;
      for (let i = 0; i < n; i++) {
        running += diff[i];
        res[i] = running;
      }
      return res;
    }

#### 1.2. Серия обновлений над исходным массивом
- Идея: строим `diff` по `nums`, накатываем все запросы `[l, r, inc]` через `addRangeDiff` за `O(1)` каждый, затем один раз восстанавливаем итоговый массив.
- Сложность: время `O(n + updates.length)`, память `O(n)`.

    function modifiedArray(nums, updates) {
      const diff = createDifferenceArray(nums);
      for (const [l, r, inc] of updates) {
        addRangeDiff(diff, l, r, inc);
      }
      return buildFromDiff(diff);
    }

---

### Раздел 2. Множественные обновления и интервальные задачи

#### 2.1. Максимальное число одновременных интервалов `[start, end]` (включительно)
- Идея: находим максимальную координату `maxEnd`, создаём разностный массив длины `maxEnd + 2`, для каждого `[s, e]` делаем `+1` в `s` и `-1` в `e + 1`, затем проходим префиксной суммой и фиксируем максимум.
- Сложность: время `O(maxEnd + intervals.length)`, память `O(maxEnd)`.

    function maxConcurrentIntervals(intervals) {
      if (!Array.isArray(intervals) || intervals.length === 0) return 0;
      let maxEnd = 0;
      for (const [, e] of intervals) {
        if (e > maxEnd) maxEnd = e;
      }

      const diff = new Array(maxEnd + 2).fill(0);
      for (const [s, e] of intervals) {
        diff[s] += 1;
        diff[e + 1] -= 1;
      }

      let cur = 0;
      let peak = 0;
      for (let i = 0; i <= maxEnd; i++) {
        cur += diff[i];
        if (cur > peak) peak = cur;
      }

      return peak;
    }

#### 2.2. Проверка лимита вместимости для поездок `[passengers, from, to]`
- Идея: пассажиры едут на полуинтервале `[from, to)` — сажают на `from` (`+passengers`) и выходят на `to` (`-passengers`). Считаем текущее число пассажиров префиксной суммой и проверяем, не превышает ли оно `capacity`.
- Сложность: время `O(maxStop + trips.length)`, память `O(maxStop)`.

    function canFitAllTrips(trips, capacity, maxStops = 1000) {
      const diff = new Array(maxStops + 2).fill(0);
      for (const [passengers, from, to] of trips) {
        if (from < to) {
          diff[from] += passengers;
          diff[to] -= passengers;
        }
      }

      let load = 0;
      for (let i = 0; i <= maxStops; i++) {
        load += diff[i];
        if (load > capacity) return false;
      }

      return true;
    }

#### 2.3. Подсчёт индексов, покрытых хотя бы `k` интервалами
- Идея: на массиве длины `n` отмечаем каждый отрезок `[l, r]` в разностном массиве (`+1` в `l`, `-1` в `r + 1`), затем одним проходом накапливаем покрытие и считаем позиции с `coverage >= k`.
- Сложность: время `O(n + ranges.length)`, память `O(n)`.

    function countCoveredAtLeastK(n, ranges, k) {
      if (n <= 0 || k <= 0) return Math.max(0, n);
      const diff = new Array(n + 1).fill(0);

      for (const [l, r] of ranges) {
        if (l > r || r < 0 || l >= n) continue;
        const left = Math.max(0, l);
        const right = Math.min(n - 1, r);
        diff[left] += 1;
        diff[right + 1] -= 1;
      }

      let coverage = 0;
      let ans = 0;
      for (let i = 0; i < n; i++) {
        coverage += diff[i];
        if (coverage >= k) ans++;
      }

      return ans;
    }

---

### Раздел 3. Переход в 2D и связка с другими приёмами

#### 3.1. Двумерный разностный массив для прямоугольных обновлений
- Идея: в разностной матрице `d` размера `(m + 2) x (n + 2)` прибавление `val` на прямоугольнике `[r1..r2, c1..c2]` делается четырьмя операциями:
  `d[r1][c1] += val`, `d[r1][c2 + 1] -= val`, `d[r2 + 1][c1] -= val`, `d[r2 + 1][c2 + 1] += val`.
  Затем двумерной префиксной суммой получаем приращения для каждой клетки и складываем с исходной матрицей.
- Сложность: обновление прямоугольника `O(1)`, построение/восстановление `O(m * n)`, память `O(m * n)`.

    function apply2DRangeUpdates(matrix, rectUpdates) {
      const m = matrix.length;
      const n = m > 0 ? matrix[0].length : 0;
      if (m === 0 || n === 0) return [];

      const d = Array.from({ length: m + 2 }, () => new Array(n + 2).fill(0));

      for (const [r1, c1, r2, c2, val] of rectUpdates) {
        d[r1][c1] += val;
        d[r1][c2 + 1] -= val;
        d[r2 + 1][c1] -= val;
        d[r2 + 1][c2 + 1] += val;
      }

      const delta = Array.from({ length: m }, () => new Array(n).fill(0));
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          const fromTop = r > 0 ? delta[r - 1][c] : 0;
          const fromLeft = c > 0 ? delta[r][c - 1] : 0;
          const fromDiag = r > 0 && c > 0 ? delta[r - 1][c - 1] : 0;
          delta[r][c] = d[r][c] + fromTop + fromLeft - fromDiag;
        }
      }

      const out = Array.from({ length: m }, (_, r) =>
        Array.from({ length: n }, (__, c) => matrix[r][c] + delta[r][c])
      );
      return out;
    }

#### 3.2. Минимальное число операций на отрезках для приведения к `target`
- Идея: переходим к массиву остатков `rem[i] = target - nums[i]` и его разностному представлению `diff` (где `diff[0] = rem[0]` и `diff[i] = rem[i] - rem[i - 1]`). Каждая операция на отрезке меняет `diff` в двух точках (`+delta` и `-delta`); чтобы все элементы `rem` стали нулями, все `diff[i]` должны стать нулями. Сумма модулей положительных (или отрицательных) скачков в `diff` задаёт минимальное число единичных операций (`±1` на отрезке), а если разрешены произвольные величины на отрезке — число ненулевых элементов в `diff`.
- Сложность: время `O(n)`, память `O(n)`.

    function minUnitRangeOpsToTarget(nums, target = 0) {
      const n = nums.length;
      if (n === 0) return 0;

      const rem = new Array(n);
      for (let i = 0; i < n; i++) {
        rem[i] = target - nums[i];
      }

      let posOps = Math.max(0, rem[0]);
      let negOps = Math.max(0, -rem[0]);

      for (let i = 1; i < n; i++) {
        const step = rem[i] - rem[i - 1];
        if (step > 0) posOps += step;
        else if (step < 0) negOps += -step;
      }

      return Math.max(posOps, negOps);
    }
