# Жадные алгоритмы и сортировка с компаратором — Шпаргалка, Big O и решения (JavaScript)

## Правила жадности и сортировки в JS

1. **Компаратор в `Array.prototype.sort(compare)`:**
   - Возвращает `< 0`, если `a` должен идти раньше `b`; `0` — если порядок безразличен; `> 0` — если `b` раньше `a`.
   - Никогда не вызывай `.sort()` без аргументов для чисел: без компаратора JS сортирует элементы как строки (`10` окажется раньше `2`).
   - `.sort()` мутирует исходный массив — для чистоты делай копию `[...arr].sort(...)`.
   - Компаратор должен быть строгим слабым порядком (транзитивным и антисимметричным): для чисел используй `a - b` или `a < b ? -1 : a > b ? 1 : 0` (избегая переполнения/ошибок на `Infinity`).
2. **Жадность vs Динамическое программирование:**
   - Жадный алгоритм не перебирает варианты и не возвращается назад: он фиксирует решение на текущем шаге по заданному инварианту.
   - Если локальный оптимум может заблокировать глобальный (например, при нестандартных номиналах монет или выборе с возвратом), нужно DP или backtracking.
3. **Типичный жадный критерий для интервалов:**
   - Выбор максимума непересекающихся интервалов и покрытие отрезков точками почти всегда строятся по сортировке **по правому краю (`end` по возрастанию)**, а слияние интервалов — **по левому краю (`start` по возрастанию)**.

## Сложность (Big O)
- **Сортировка массива длины `n`:** время `O(n log n)`, память `O(n)` при создании копии (`[...arr]`) плюс служебная память движка.
- **Линейный жадный проход после сортировки:** время `O(n log n)` в сумме (или `O(n)`, если вход уже отсортирован), память `O(n)` при копировании/результате или `O(1)` поверх исходного массива.

---

## Решения

### Раздел 1. Сортировка с компаратором в JS

#### 1.1. Безопасная сортировка без мутации и компараторы по ключам
- Идея: копируем входной массив через `[...items]`, применяем компаратор и при необходимости используем составное сравнение по нескольким полям.
- Сложность: время `O(n log n)`, память `O(n)`.

    function sortSafe(items, compareFn) {
      return [...items].sort(compareFn);
    }

    function compareNumbersAsc(a, b) {
      if (a === b) return 0;
      return a < b ? -1 : 1;
    }

    function compareByPriorityThenId(a, b) {
      if (a.priority !== b.priority) {
        return b.priority - a.priority; // выше приоритет — раньше
      }
      if (a.id === b.id) return 0;
      return a.id < b.id ? -1 : 1;
    }

#### 1.2. Наибольшее число из массива неотрицательных чисел
- Идея: переводим числа в строки и сортируем пары `(a, b)` по сравнению `('' + b + a).localeCompare('' + a + b)` (или лексикографически через `<` / `>` по кодовым точкам: `(b + a) > (a + b) ? 1 : (b + a) < (a + b) ? -1 : 0`). Если первый символ результата `'0'`, значит все числа были нулями и возвращаем `'0'`.
- Сложность: время `O(n log n * L)`, где `L` — средняя длина строкового представления числа; память `O(n * L)`.

    function largestConcatenatedNumber(nums) {
      const parts = nums.map(String).sort((a, b) => {
        const ab = a + b;
        const ba = b + a;
        if (ab === ba) return 0;
        return ba > ab ? 1 : -1;
      });

      if (parts.length === 0 || parts[0] === '0') {
        return '0';
      }
      return parts.join('');
    }

---

### Раздел 2. Интервалы и расписания

#### 2.1. Слияние пересекающихся интервалов
- Идея: сортируем интервалы по `start` по возрастанию. Идём по ним и сравниваем `nextStart` с `current[1]`: если `nextStart <= current[1]`, расширяем правую границу `current[1] = Math.max(current[1], nextEnd)`; иначе добавляем новый интервал в ответ.
- Сложность: время `O(n log n)`, память `O(n)`.

    function mergeIntervals(intervals) {
      if (!Array.isArray(intervals) || intervals.length === 0) return [];
      const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const merged = [[sorted[0][0], sorted[0][1]]];

      for (let i = 1; i < sorted.length; i++) {
        const [start, end] = sorted[i];
        const last = merged[merged.length - 1];
        if (start <= last[1]) {
          if (end > last[1]) last[1] = end;
        } else {
          merged.push([start, end]);
        }
      }

      return merged;
    }

#### 2.2. Максимум непересекающихся интервалов и минимум удалений
- Идея: сортируем интервалы по правому краю `end` по возрастанию. Жадно берём интервал, если его `start >= lastEnd` (он не пересекается с предыдущим выбранным и оставляет максимум места вправо). Число удаляемых равно `intervals.length - maxNonOverlapping`.
- Сложность: время `O(n log n)`, память `O(n)`.

    function nonOverlappingIntervalsStats(intervals) {
      if (!Array.isArray(intervals) || intervals.length === 0) {
        return { maxKept: 0, minRemoved: 0 };
      }

      const sorted = [...intervals].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      let maxKept = 1;
      let lastEnd = sorted[0][1];

      for (let i = 1; i < sorted.length; i++) {
        const [start, end] = sorted[i];
        if (start >= lastEnd) {
          maxKept++;
          lastEnd = end;
        }
      }

      return {
        maxKept,
        minRemoved: intervals.length - maxKept,
      };
    }

#### 2.3. Минимальное число точек для покрытия всех отрезков `[start, end]`
- Идея: сортируем отрезки по правому краю `end` по возрастанию. Ставим точку в правый конец текущего отрезка `point = end`: она покроет его и все следующие отрезки, чей `start <= point`. Если у очередного отрезка `start > point`, ставим новую точку в его `end`.
- Сложность: время `O(n log n)`, память `O(n)`.

    function minPointsToCoverIntervals(intervals) {
      if (!Array.isArray(intervals) || intervals.length === 0) return 0;
      const sorted = [...intervals].sort((a, b) => a[1] - b[1] || a[0] - b[0]);

      let pointsCount = 1;
      let currentPoint = sorted[0][1];

      for (let i = 1; i < sorted.length; i++) {
        const [start, end] = sorted[i];
        if (start > currentPoint) {
          pointsCount++;
          currentPoint = end;
        }
      }

      return pointsCount;
    }

---

### Раздел 3. Классические жадные задачи

#### 3.1. Достижимость конца массива и минимум прыжков
- Идея: в `canJump` поддерживаем самую дальнюю достижимую позицию `farthest`; если `i > farthest`, до `i` не добраться. В `minJumps` делим массив на «уровни прыжков»: `currentEnd` — граница текущего прыжка, `farthest` — максимум на следующем прыжке; при достижении `currentEnd` увеличиваем счётчик прыжков и обновляем `currentEnd = farthest`.
- Сложность: время `O(n)`, память `O(1)`.

    function canJump(nums) {
      let farthest = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i > farthest) return false;
        if (i + nums[i] > farthest) {
          farthest = i + nums[i];
        }
      }
      return true;
    }

    function minJumps(nums) {
      if (nums.length <= 1) return 0;
      let jumps = 0;
      let currentEnd = 0;
      let farthest = 0;

      for (let i = 0; i < nums.length - 1; i++) {
        if (i + nums[i] > farthest) {
          farthest = i + nums[i];
        }
        if (i === currentEnd) {
          jumps++;
          currentEnd = farthest;
          if (currentEnd >= nums.length - 1) break;
        }
      }

      return jumps;
    }

#### 3.2. Круговой маршрут с топливом (Gas Station)
- Идея: если суммарный баланс топлива по всему кругу `totalDiff = sum(gas[i] - cost[i]) < 0`, объехать круг невозможно (`-1`). Иначе идём по станциям, накапливая `tank += gas[i] - cost[i]`: если `tank < 0`, значит ни одна станция от `start` до `i` включительно не может быть стартом — сдвигаем `start = i + 1` и сбрасываем `tank = 0`.
- Сложность: время `O(n)`, память `O(1)`.

    function canCompleteCircuit(gas, cost) {
      let totalDiff = 0;
      let tank = 0;
      let start = 0;

      for (let i = 0; i < gas.length; i++) {
        const diff = gas[i] - cost[i];
        totalDiff += diff;
        tank += diff;

        if (tank < 0) {
          start = i + 1;
          tank = 0;
        }
      }

      return totalDiff >= 0 ? start : -1;
    }

#### 3.3. Жадный размен и контрпример неоптимальности
- Идея: сортируем номиналы по убыванию и на каждом шаге берём максимум монет/купюр текущего номинала. Контрпример: номиналы `[4, 3, 1]` и сумма `6` — жадный алгоритм возьмёт `4 + 1 + 1` (3 монеты), хотя оптимально `3 + 3` (2 монеты).
- Сложность: время `O(D log D + D)` (где `D` — число номиналов), память `O(D)`.

    function greedyChange(amount, denominations) {
      const sorted = [...denominations].sort((a, b) => b - a);
      let rem = amount;
      let coinsUsed = 0;
      const breakdown = [];

      for (const denom of sorted) {
        if (denom <= 0) continue;
        const count = Math.floor(rem / denom);
        if (count > 0) {
          coinsUsed += count;
          rem -= count * denom;
          breakdown.push({ denom, count });
        }
      }

      return {
        exact: rem === 0,
        coinsUsed,
        remainder: rem,
        breakdown,
      };
    }
