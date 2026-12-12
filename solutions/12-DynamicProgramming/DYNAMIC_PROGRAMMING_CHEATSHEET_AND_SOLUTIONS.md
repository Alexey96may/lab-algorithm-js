# Динамическое программирование — Шпаргалка, Big O и решения (JavaScript)

## Как проектировать DP

1. **Определи состояние:** что означает `dp[i]` (в 1D) или `dp[i][j]` (в 2D)? Формулируй строго и однозначно (например, «максимальная сумма несмежных элементов на префиксе `0..i`» или «длина LCS для префиксов `s1[0..i-1]` и `s2[0..j-1]`»).
2. **Запиши переход (формулу Беллмана/рекуррентность):** как новое состояние выражается через уже вычисленные меньшие состояния.
3. **Задай базу и порядок обхода:** заполняй состояния так, чтобы к моменту вычисления текущего `dp[...]` все нужные предшествующие значения уже были готовы.
4. **Оптимизируй память:** если `dp[i]` зависит только от `dp[i - 1]` и `dp[i - 2]`, достаточно нескольких переменных (`O(1)` памяти); если строка `dp[r]` зависит только от предыдущей строки `dp[r - 1]`, таблицу `m x n` можно сжать до массива длины `n` (при обходе суммы в рюкзаке 0/1 иди справа налево, чтобы не использовать один элемент дважды).

## Сложность (Big O)
- **1D DP по массиву длины `n`:** время `O(n)` (или `O(n^2)` для классического LIS через `dp[i]`), память `O(n)` или `O(1)` при сжатии.
- **2D DP по сетке `m x n` или двум строкам длин `m` и `n`:** время `O(m * n)`, память `O(m * n)` или `O(min(m, n))` / `O(n)` при сжатии строк.
- **0/1 рюкзак / подмножество с суммой `target` на `n` элементах:** время `O(n * target)`, память `O(target)` при обратном проходе по сумме.

---

## Решения

### Раздел 1. Одномерная динамика

#### 1.1. Лестница (способы дойти до ступени `n`)
- Идея: до ступени `i` можно дойти с `i - 1` (шаг на 1) или с `i - 2` (шаг на 2): `ways(i) = ways(i - 1) + ways(i - 2)`. База: `ways(0) = 1`, `ways(1) = 1`.
- Сложность: время `O(n)`, память `O(1)` в оптимизированной версии.

    function climbStairs(n) {
      if (n <= 1) return 1;
      let prev2 = 1; // ways(0)
      let prev1 = 1; // ways(1)

      for (let i = 2; i <= n; i++) {
        const cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
      }

      return prev1;
    }

#### 1.2. Максимальная сумма несмежных элементов
- Идея: для каждого элемента `nums[i]` либо пропускаем его (берём `prev1`), либо берём его и прибавляем лучший результат до `i - 2` (`prev2 + nums[i]`).
- Сложность: время `O(n)`, память `O(1)`.

    function robNonAdjacent(nums) {
      if (!Array.isArray(nums) || nums.length === 0) return 0;
      let prev2 = 0; // dp[i - 2]
      let prev1 = 0; // dp[i - 1]

      for (const val of nums) {
        const cur = Math.max(prev1, prev2 + val);
        prev2 = prev1;
        prev1 = cur;
      }

      return prev1;
    }

#### 1.3. Минимальное число монет для суммы `amount`
- Идея: `dp[s]` — минимальное число монет для суммы `s` (инициализируем `Infinity`, `dp[0] = 0`). Для каждой суммы `s` от `1` до `amount` перебираем монеты `c <= s` и обновляем `dp[s] = Math.min(dp[s], dp[s - c] + 1)`.
- Сложность: время `O(amount * coins.length)`, память `O(amount)`.

    function coinChangeMinCoins(coins, amount) {
      if (amount === 0) return 0;
      const INF = amount + 1;
      const dp = new Array(amount + 1).fill(INF);
      dp[0] = 0;

      for (let s = 1; s <= amount; s++) {
        for (const coin of coins) {
          if (coin <= s && dp[s - coin] + 1 < dp[s]) {
            dp[s] = dp[s - coin] + 1;
          }
        }
      }

      return dp[amount] === INF ? -1 : dp[amount];
    }

#### 1.4. Длина наибольшей возрастающей подпоследовательности (LIS)
- Идея: `dp[i]` — длина самой длинной строго возрастающей подпоследовательности, заканчивающейся на индексе `i` (минимум `1`). Для каждого `i` смотрим все `j < i`: если `nums[j] < nums[i]`, обновляем `dp[i] = Math.max(dp[i], dp[j] + 1)`.
- Сложность: время `O(n^2)`, память `O(n)`.

    function lengthOfLIS(nums) {
      if (!Array.isArray(nums) || nums.length === 0) return 0;
      const dp = new Array(nums.length).fill(1);
      let best = 1;

      for (let i = 1; i < nums.length; i++) {
        for (let j = 0; j < i; j++) {
          if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
            dp[i] = dp[j] + 1;
          }
        }
        if (dp[i] > best) best = dp[i];
      }

      return best;
    }

---

### Раздел 2. Многомерная динамика

#### 2.1. Уникальные пути в сетке `m x n` с препятствиями
- Идея: в клетку `(r, c)` можно прийти сверху `(r - 1, c)` или слева `(r, c - 1)`. Если клетка заблокирована (`grid[r][c] === 1`), число путей в неё равно `0`; иначе сжимаем до одномерного массива `dp` по столбцам: `dp[c] = dp[c] + dp[c - 1]`.
- Сложность: время `O(m * n)`, память `O(n)`.

    function uniquePathsWithObstacles(grid) {
      const m = grid.length;
      const n = m > 0 ? grid[0].length : 0;
      if (m === 0 || n === 0) return 0;
      if (grid[0][0] === 1 || grid[m - 1][n - 1] === 1) return 0;

      const dp = new Array(n).fill(0);
      dp[0] = 1;

      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          if (grid[r][c] === 1) {
            dp[c] = 0;
          } else if (c > 0) {
            dp[c] += dp[c - 1];
          }
        }
      }

      return dp[n - 1];
    }

#### 2.2. Минимальная сумма пути в матрице
- Идея: `dp[c]` — минимальная сумма пути от `(0, 0)` до текущей строки и столбца `c`. Для первой строки идём только слева направо; для остальных строк выбираем минимум между приходом сверху (`dp[c]`) и слева (`dp[c - 1]`), прибавляя `grid[r][c]`.
- Сложность: время `O(m * n)`, память `O(n)`.

    function minPathSumGrid(grid) {
      const m = grid.length;
      const n = m > 0 ? grid[0].length : 0;
      if (m === 0 || n === 0) return 0;

      const dp = new Array(n).fill(0);
      dp[0] = grid[0][0];

      for (let c = 1; c < n; c++) {
        dp[c] = dp[c - 1] + grid[0][c];
      }

      for (let r = 1; r < m; r++) {
        dp[0] += grid[r][0];
        for (let c = 1; c < n; c++) {
          dp[c] = grid[r][c] + Math.min(dp[c], dp[c - 1]);
        }
      }

      return dp[n - 1];
    }

#### 2.3. Наибольшая общая подпоследовательность (LCS)
- Идея: `dp[i][j]` — длина LCS для префиксов `text1[0..i-1]` и `text2[0..j-1]`. Если `text1[i - 1] === text2[j - 1]`, берём `1 + dp[i - 1][j - 1]`; иначе `Math.max(dp[i - 1][j], dp[i][j - 1])`.
- Сложность: время `O(m * n)`, память `O(m * n)` (можно сжать до `O(min(m, n))`).

    function longestCommonSubsequence(text1, text2) {
      const m = text1.length;
      const n = text2.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          if (text1[i - 1] === text2[j - 1]) {
            dp[i][j] = 1 + dp[i - 1][j - 1];
          } else {
            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          }
        }
      }

      return dp[m][n];
    }

#### 2.4. Разбиение массива на два подмножества с равной суммой (0/1 рюкзак)
- Идея: если общая сумма `total` нечётна, разбиение невозможно. Иначе ищем целевую сумму `target = total / 2`: `dp[s]` означает, достижима ли сумма `s`. Перебираем числа `x` и обновляем `dp` от `target` вниз к `x`, чтобы каждое число использовалось максимум один раз.
- Сложность: время `O(n * target)`, память `O(target)`.

    function canPartitionEqualSubsetSum(nums) {
      let total = 0;
      for (const x of nums) total += x;
      if (total % 2 !== 0) return false;

      const target = total / 2;
      const dp = new Array(target + 1).fill(false);
      dp[0] = true;

      for (const x of nums) {
        if (x > target) continue;
        for (let s = target; s >= x; s--) {
          if (dp[s - x]) {
            dp[s] = true;
          }
        }
        if (dp[target]) return true;
      }

      return dp[target];
    }
