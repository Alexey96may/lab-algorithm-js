# Бинарный поиск (Binary Search) — Шпаргалка, Big O и решения (JavaScript)

## Основные правила и инварианты

1. **Монотонность:**
   - Бинарный поиск работает не только для поиска конкретного числа в массиве, но и для любого монотонного предиката ok(mid): если ok(x) истинно, то оно истинно для всех x >= x0 (или <= x0).
2. **Безопасный расчёт середины и границ:**
   - В JavaScript: const mid = lo + Math.floor((hi - lo) / 2);
   - Следи за тем, чтобы границы lo и hi всегда двигались так, чтобы цикл гарантированно завершался (при hi = mid ставь lo = mid + 1; при lo = mid ставь hi = mid - 1, если вычисляешь mid = lo + Math.floor((hi - lo + 1) / 2)).
3. **Двойной бинарный поиск:**
   - Либо два последовательных бинарных поиска (например, левая и правая граница), либо внешний бинарный поиск по ответу/строке и внутренний бинарный поиск для проверки/подсчёта.

## Сложность (Big O)
- **Базовый бинарный поиск:** время O(log n), память O(1).
- **Двойной бинарный поиск:**
  - По матрице m x n (по строкам + внутри строки): время O(log m + log n) = O(log(m * n)), память O(1).
  - По значению в двух отсортированных массивах длин n и m: время O(log(maxVal - minVal) * (log n + log m)), память O(1).

---

## Решения

### Раздел 1. Базовый бинарный поиск

#### 1.1. Классический бинарный поиск
- Идея: сужаем отрезок [lo, hi] до тех пор, пока lo <= hi. Сравниваем nums[mid] с target и отбрасываем половину.
- Сложность: время O(log n), память O(1).

    function binarySearch(nums, target) {
      let lo = 0;
      let hi = nums.length - 1;

      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return -1;
    }

#### 1.2. Первое и последнее вхождение элемента
- Идея: делаем два бинарных поиска — первый ищет самый левый индекс с nums[mid] >= target (нижняя граница), второй ищет самый правый индекс с nums[mid] <= target (верхняя граница).
- Сложность: время O(log n), память O(1).

    function findFirstAndLast(nums, target) {
      function lowerBound(arr, x) {
        let lo = 0;
        let hi = arr.length;
        while (lo < hi) {
          const mid = lo + Math.floor((hi - lo) / 2);
          if (arr[mid] < x) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      }

      function upperBound(arr, x) {
        let lo = 0;
        let hi = arr.length;
        while (lo < hi) {
          const mid = lo + Math.floor((hi - lo) / 2);
          if (arr[mid] <= x) lo = mid + 1;
          else hi = mid;
        }
        return lo - 1;
      }

      if (!nums.length) return [-1, -1];
      const first = lowerBound(nums, target);
      if (first >= nums.length || nums[first] !== target) return [-1, -1];
      const last = upperBound(nums, target);
      return [first, last];
    }

#### 1.3. Позиция вставки (Lower Bound)
- Идея: ищем первый индекс, где nums[mid] >= target. Если таких нет, ответом будет nums.length.
- Сложность: время O(log n), память O(1).

    function searchInsert(nums, target) {
      let lo = 0;
      let hi = nums.length;

      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }

#### 1.4. Поиск по ответу: минимальная грузоподъёмность
- Идея: нижняя граница поиска lo = Math.max(...weights), верхняя граница hi = sum(weights). Функция canFit(cap) жадно проверяет, сколько интервалов нужно при лимите cap. Если интервалов <= D, пробуем меньший cap (hi = mid), иначе увеличиваем lo = mid + 1.
- Сложность: время O(n log(sum(weights))), память O(1).

    function minCapacity(weights, D) {
      if (!weights.length || D <= 0) return 0;
      let lo = 0;
      let hi = 0;
      for (const w of weights) {
        if (w > lo) lo = w;
        hi += w;
      }

      function canFit(cap) {
        let chunks = 1;
        let cur = 0;
        for (const w of weights) {
          if (cur + w > cap) {
            chunks++;
            cur = w;
          } else {
            cur += w;
          }
        }
        return chunks <= D;
      }

      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (canFit(mid)) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    }

---

### Раздел 2. Двойной бинарный поиск

#### 2.1. Поиск в отсортированной матрице (2D)
- Идея: первый бинарный поиск выбирает строку row, где row[0] <= target <= row[n - 1]; второй бинарный поиск ищет target внутри выбранной строки.
- Сложность: время O(log m + log n), память O(1).

    function searchMatrixTwoBinary(matrix, target) {
      const m = matrix.length;
      if (!m || !matrix[0].length) return false;
      const n = matrix[0].length;

      let top = 0;
      let bot = m - 1;
      let targetRow = -1;

      while (top <= bot) {
        const midRow = top + Math.floor((bot - top) / 2);
        if (target < matrix[midRow][0]) {
          bot = midRow - 1;
        } else if (target > matrix[midRow][n - 1]) {
          top = midRow + 1;
        } else {
          targetRow = midRow;
          break;
        }
      }

      if (targetRow === -1) return false;

      let lo = 0;
      let hi = n - 1;
      const row = matrix[targetRow];

      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (row[mid] === target) return true;
        if (row[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return false;
    }

#### 2.2. Диапазон индексов через два бинарных поиска
- Идея: отдельно находим левый индекс первого вхождения и правый индекс последнего вхождения бинарным поиском, без проходов вбок.
- Сложность: время O(log n), память O(1).

    function searchRangeDoubleBinary(nums, target) {
      function findLeft(arr, val) {
        let lo = 0;
        let hi = arr.length - 1;
        let ans = -1;
        while (lo <= hi) {
          const mid = lo + Math.floor((hi - lo) / 2);
          if (arr[mid] >= val) {
            if (arr[mid] === val) ans = mid;
            hi = mid - 1;
          } else {
            lo = mid + 1;
          }
        }
        return ans;
      }

      function findRight(arr, val) {
        let lo = 0;
        let hi = arr.length - 1;
        let ans = -1;
        while (lo <= hi) {
          const mid = lo + Math.floor((hi - lo) / 2);
          if (arr[mid] <= val) {
            if (arr[mid] === val) ans = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }
        return ans;
      }

      const left = findLeft(nums, target);
      if (left === -1) return [-1, -1];
      const right = findRight(nums, target);
      return [left, right];
    }

#### 2.3. K-й наименьший элемент в двух отсортированных массивах
- Идея: бинарным поиском по значению [lo, hi] находим наименьшее число mid, для которого количество элементов <= mid в nums1 и nums2 (подсчитывается в каждом массиве бинарным поиском upperBound) не меньше k.
- Сложность: время O(log(maxVal - minVal) * (log n + log m)), память O(1).

    function kthSmallestInTwoSorted(nums1, nums2, k) {
      function countLessOrEqual(arr, x) {
        let lo = 0;
        let hi = arr.length;
        while (lo < hi) {
          const mid = lo + Math.floor((hi - lo) / 2);
          if (arr[mid] <= x) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      }

      const minVal = Math.min(
        nums1.length ? nums1[0] : Infinity,
        nums2.length ? nums2[0] : Infinity
      );
      const maxVal = Math.max(
        nums1.length ? nums1[nums1.length - 1] : -Infinity,
        nums2.length ? nums2[nums2.length - 1] : -Infinity
      );

      let lo = minVal;
      let hi = maxVal;

      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        const totalLE = countLessOrEqual(nums1, mid) + countLessOrEqual(nums2, mid);
        if (totalLE >= k) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    }
