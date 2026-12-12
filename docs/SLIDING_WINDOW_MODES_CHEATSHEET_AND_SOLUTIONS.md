# Плавающее окно — Шпаргалка, Big O и решения

## Суть подходов по типам окон

1. **Окна фиксируемой длины (k):**
   - Размер окна постоянен: как только правый край доходит до k, каждый шаг сдвигает окно на 1 вправо (добавляем правый элемент, убираем элемент на left = i - k).
   - Время: O(n), память: O(1) (или O(n) для массива ответов).

2. **Пересекающиеся окна (динамическое окно [left, right]):**
   - Правая граница right расширяет окно, левая граница left сжимает окно при нарушении инварианта (например, появились дубликаты, превышен лимит уникальных символов/замен или достигнута целевая сумма).
   - Время: O(n) — каждый индекс посещается указателями left и right не более одного раза.
   - Память: O(1) или O(m), где m — размер словаря/множества состояния окна.

3. **Непересекающиеся окна:**
   - Окна не должны накладываться по индексам. Часто сочетаются с префиксными суммами / лучшим результатом слева (prefix best) и лучшим справа (suffix best), либо с жадным сбросом левой границы при конфликте/выполнении условия.
   - Время: O(n), память: O(n) при использовании префиксных/суффиксных массивов или O(1) / O(m) при жадном проходе.

---

## Решения

### Блок 1. Окна фиксируемой длины

#### 1.1. Максимальная сумма окна длины k
- Идея: копим сумму первых k элементов, затем для каждого i от k до n - 1 делаем sum += nums[i] - nums[i - k] и обновляем максимум.
- Сложность: время O(n), память O(1).

    function maxWindowSum(nums, k) {
      if (!Array.isArray(nums) || k <= 0 || nums.length < k) return null;
      let sum = 0;
      for (let i = 0; i < k; i++) sum += nums[i];
      let best = sum;

      for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > best) best = sum;
      }
      return best;
    }

#### 1.2. Скользящее среднее окна длины k
- Идея: пересчитываем сумму окна за O(1) и кладём sum / k для каждого окна начиная с индекса k - 1.
- Сложность: время O(n), память O(n) на результат.

    function windowAverages(nums, k) {
      if (!Array.isArray(nums) || k <= 0 || nums.length < k) return [];
      const out = [];
      let sum = 0;

      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        if (i >= k) sum -= nums[i - k];
        if (i >= k - 1) out.push(sum / k);
      }
      return out;
    }

#### 1.3. Минимум обменов для блока единиц длины k
- Идея: пусть onesTotal — общее число 1 в массиве. Если onesTotal <= 1, обменов нужно 0. Иначе берём окно длины k = onesTotal, считаем число единиц в окне; нужно заменить (k - onesInWindow) нулей. Берём минимум по всем окнам.
- Сложность: время O(n), память O(1).

    function minSwapsToGroupOnes(nums) {
      let onesTotal = 0;
      for (const x of nums) if (x === 1) onesTotal++;
      if (onesTotal <= 1) return 0;

      const k = onesTotal;
      let onesInWin = 0;
      for (let i = 0; i < k; i++) if (nums[i] === 1) onesInWin++;

      let maxOnes = onesInWin;
      for (let i = k; i < nums.length; i++) {
        if (nums[i] === 1) onesInWin++;
        if (nums[i - k] === 1) onesInWin--;
        if (onesInWin > maxOnes) maxOnes = onesInWin;
      }
      return k - maxOnes;
    }

#### 1.4. Максимум гласных в окне длины k
- Идея: поддерживаем счётчик гласных в текущем окне [i - k + 1 .. i], при сдвиге добавляем новый символ (если гласный) и вычитаем ушедший за левую границу (если гласный).
- Сложность: время O(n), память O(1).

    function maxVowelsInWindow(s, k) {
      if (k <= 0 || s.length < k) return 0;
      const isVowel = (ch) => 'aeiouAEIOU'.includes(ch);
      let vowels = 0;
      let best = 0;

      for (let i = 0; i < s.length; i++) {
        if (isVowel(s[i])) vowels++;
        if (i >= k && isVowel(s[i - k])) vowels--;
        if (i >= k - 1 && vowels > best) best = vowels;
      }
      return best;
    }

---

### Блок 2. Пересекающиеся окна

#### 2.1. Самая длинная подстрока без повторяющихся символов
- Идея: Map хранит последний индекс символа. Если ch уже встречался на индексе >= left, сдвигаем left = lastPos.get(ch) + 1. Обновляем максимум right - left + 1.
- Сложность: время O(n), память O(min(n, алфавит)).

    function longestUniqueSubstring(s) {
      const lastPos = new Map();
      let left = 0;
      let best = 0;

      for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        if (lastPos.has(ch) && lastPos.get(ch) >= left) {
          left = lastPos.get(ch) + 1;
        }
        lastPos.set(ch, right);
        const len = right - left + 1;
        if (len > best) best = len;
      }
      return best;
    }

#### 2.2. Наименьший подотрезок с суммой >= target
- Идея: двигаем right и копим sum. Пока sum >= target, фиксируем длину right - left + 1 и сдвигаем left вправо, вычитая nums[left].
- Сложность: время O(n), память O(1).

    function minLengthSubarrayTarget(target, nums) {
      let left = 0;
      let sum = 0;
      let best = Infinity;

      for (let right = 0; right < nums.length; right++) {
        sum += nums[right];
        while (sum >= target) {
          const len = right - left + 1;
          if (len < best) best = len;
          sum -= nums[left++];
        }
      }
      return best === Infinity ? 0 : best;
    }

#### 2.3. Самая длинная подстрока с не более чем k различными символами
- Идея: Map считает частоты символов в текущем пересекающемся окне. При freq.size > k сдвигаем left и уменьшаем счётчик левого символа (при 0 удаляем ключ).
- Сложность: время O(n), память O(k).

    function longestAtMostKDistinct(s, k) {
      if (k <= 0 || s.length === 0) return 0;
      const freq = new Map();
      let left = 0;
      let best = 0;

      for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        freq.set(ch, (freq.get(ch) || 0) + 1);

        while (freq.size > k) {
          const drop = s[left++];
          const next = freq.get(drop) - 1;
          if (next === 0) freq.delete(drop);
          else freq.set(drop, next);
        }

        const len = right - left + 1;
        if (len > best) best = len;
      }
      return best;
    }

#### 2.4. Максимум единиц с не более чем k заменами нулей
- Идея: считаем число нулей zeroes в окне [left, right]. Когда zeroes > k, двигаем left вправо, уменьшая zeroes при встрече 0. Максимум — лучшая длина right - left + 1.
- Сложность: время O(n), память O(1).

    function longestOnesWithFlips(nums, k) {
      let left = 0;
      let zeroes = 0;
      let best = 0;

      for (let right = 0; right < nums.length; right++) {
        if (nums[right] === 0) zeroes++;
        while (zeroes > k) {
          if (nums[left] === 0) zeroes--;
          left++;
        }
        const len = right - left + 1;
        if (len > best) best = len;
      }
      return best;
    }

---

### Блок 3. Непересекающиеся окна

#### 3.1. Максимальная сумма двух непересекающихся окон длин L и M
- Идея: вспомогательная функция maxTwoOrdered(nums, firstLen, secondLen) считает сумму окна firstLen, поддерживает maxFirst — лучший результат окна firstLen строго левее текущего окна secondLen, и складывает maxFirst + secondSum. Вызываем для пар (L, M) и (M, L) и берём максимум.
- Сложность: время O(n), память O(1).

    function maxTwoNonOverlappingSums(nums, L, M) {
      function bestOrdered(a, b) {
        if (a.length < L + M) return -Infinity;
        let sumA = 0;
        for (let i = 0; i < L; i++) sumA += a[i];
        let maxA = sumA;

        let sumB = 0;
        for (let i = L; i < L + M; i++) sumB += a[i];
        let ans = maxA + sumB;

        for (let i = L + M; i < a.length; i++) {
          sumA += a[i - M] - a[i - M - L];
          if (sumA > maxA) maxA = sumA;

          sumB += a[i] - a[i - M];
          if (maxA + sumB > ans) ans = maxA + sumB;
        }
        return ans;
      }

      const r1 = bestOrdered(nums, L, M);
      // Для симметрии проверяем (M, L) с теми же длинами
      let sumM = 0;
      if (nums.length < L + M) return 0;
      for (let i = 0; i < M; i++) sumM += nums[i];
      let maxM = sumM;

      let sumL = 0;
      for (let i = M; i < M + L; i++) sumL += nums[i];
      let r2 = maxM + sumL;

      for (let i = M + L; i < nums.length; i++) {
        sumM += nums[i - L] - nums[i - L - M];
        if (sumM > maxM) maxM = sumM;

        sumL += nums[i] - nums[i - L];
        if (maxM + sumL > r2) r2 = maxM + sumL;
      }

      return Math.max(r1, r2);
    }

#### 3.2. Максимум непересекающихся окон длины k с суммой >= target
- Идея: при неотрицательных числах ведём окно длины k. Как только сумма окна >= target, засчитываем непересекающееся окно и прыгаем индексом за его правый край (i += k), сбрасывая текущее окно.
- Сложность: время O(n), память O(1).

    function countNonOverlappingWindowsTarget(nums, k, target) {
      if (k <= 0 || nums.length < k) return 0;
      let count = 0;
      let sum = 0;

      for (let i = 0; i < k; i++) sum += nums[i];

      let idx = k - 1;
      while (idx < nums.length) {
        if (sum >= target) {
          count++;
          idx += k;
          if (idx < nums.length) {
            sum = 0;
            for (let j = idx - k + 1; j <= idx; j++) sum += nums[j];
          }
        } else {
          idx++;
          if (idx < nums.length) {
            sum += nums[idx] - nums[idx - k];
          }
        }
      }
      return count;
    }

#### 3.3. Максимум непересекающихся окон без повторяющихся символов
- Идея: жадно набираем текущее окно без повторов через Set. Если встретили символ, который уже есть в текущем окне, закрываем окно (+1 фрагмент), очищаем Set и начинаем новое непересекающееся окно с текущего символа. В конце (если Set не пуст) прибавляем 1.
- Сложность: время O(n), память O(min(n, алфавит)).

    function maxDisjointUniqueChunks(s) {
      if (!s.length) return 0;
      const seen = new Set();
      let chunks = 0;

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (seen.has(ch)) {
          chunks++;
          seen.clear();
        }
        seen.add(ch);
      }

      if (seen.size > 0) chunks++;
      return chunks;
    }
