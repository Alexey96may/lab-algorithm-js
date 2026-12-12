# Скользящее окно (Sliding Window) — Шпаргалка, Big O и решения

## Когда применять
- Нужен непрерывный подотрезок/подмассив/подстрока (max, min, сумма, количество, условие валидности).
- Границы left и right двигаются только вправо (0..n-1), пересчитывая состояние окна инкрементально вместо пересчёта с нуля.

## Сложность
- Время: O(n) — каждый элемент добавляется в окно и удаляется из него не более одного раза.
- Память: O(1) или O(k) / O(m) (размер словаря/множества для символов или элементов в окне).

---

## Решения

### 1.1. Максимальная сумма подмассива длины k
- Идея: набираем сумму первых k элементов, затем сдвигаем окно вправо: прибавляем nums[i] и вычитаем nums[i - k].
- Сложность: время O(n), память O(1).

    function maxSubarraySum(nums, k) {
      if (nums.length < k || k <= 0) return null;
      let windowSum = 0;
      for (let i = 0; i < k; i++) windowSum += nums[i];
      let best = windowSum;

      for (let i = k; i < nums.length; i++) {
        windowSum += nums[i] - nums[i - k];
        if (windowSum > best) best = windowSum;
      }
      return best;
    }

### 1.2. Средние всех подмассивов длины k
- Идея: тот же сдвиг суммы на nums[i] - nums[i - k], на каждом шаге записываем windowSum / k.
- Сложность: время O(n), память O(n) для результата.

    function averagesOfSubarrays(nums, k) {
      if (nums.length < k || k <= 0) return [];
      const res = [];
      let sum = 0;

      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        if (i >= k) sum -= nums[i - k];
        if (i >= k - 1) res.push(sum / k);
      }
      return res;
    }

### 1.3. Максимум гласных в подстроке длины k
- Идея: счётчик гласных в окне; при сдвиге вправо добавляем новый символ если гласный, убираем ушедший s[i - k] если гласный.
- Сложность: время O(n), память O(1).

    function maxVowels(s, k) {
      const vowels = new Set(['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U']);
      let count = 0;
      let best = 0;

      for (let i = 0; i < s.length; i++) {
        if (vowels.has(s[i])) count++;
        if (i >= k && vowels.has(s[i - k])) count--;
        if (i >= k - 1 && count > best) best = count;
      }
      return best;
    }

### 2.1. Самая длинная подстрока без повторов
- Идея: Map хранит последний индекс символа. Если символ уже встречался внутри [left, right], двигаем left = Math.max(left, map.get(ch) + 1).
- Сложность: время O(n), память O(min(n, alphabet)).

    function lengthOfLongestSubstring(s) {
      const lastIndex = new Map();
      let left = 0;
      let best = 0;

      for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
          left = lastIndex.get(ch) + 1;
        }
        lastIndex.set(ch, right);
        best = Math.max(best, right - left + 1);
      }
      return best;
    }

### 2.2. Минимальная длина подмассива с суммой >= target
- Идея: расширяем right, прибавляя nums[right]. Пока sum >= target, обновляем минимум right - left + 1 и сжимаем окно слева (sum -= nums[left++]).
- Сложность: время O(n), память O(1).

    function minSubArrayLen(target, nums) {
      let left = 0;
      let sum = 0;
      let best = Infinity;

      for (let right = 0; right < nums.length; right++) {
        sum += nums[right];
        while (sum >= target) {
          best = Math.min(best, right - left + 1);
          sum -= nums[left++];
        }
      }
      return best === Infinity ? 0 : best;
    }

### 2.3. Самая длинная подстрока с не более чем k различными символами
- Идея: Map считает частоты символов в окне. Когда уникальных ключей > k, сдвигаем left и уменьшаем счётчик, удаляя ключ при 0.
- Сложность: время O(n), память O(k).

    function lengthOfLongestKDistinct(s, k) {
      if (k <= 0 || s.length === 0) return 0;
      const freq = new Map();
      let left = 0;
      let best = 0;

      for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        freq.set(ch, (freq.get(ch) || 0) + 1);

        while (freq.size > k) {
          const outCh = s[left++];
          const nextCount = freq.get(outCh) - 1;
          if (nextCount === 0) freq.delete(outCh);
          else freq.set(outCh, nextCount);
        }

        best = Math.max(best, right - left + 1);
      }
      return best;
    }
