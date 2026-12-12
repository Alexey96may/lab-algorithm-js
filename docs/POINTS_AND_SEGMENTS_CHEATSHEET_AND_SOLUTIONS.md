# Точки и отрезки (Points and Segments) — Шпаргалка, Big O и решения (JavaScript)

## Основные приёмы

1. **Метод отрезков (сортировка + жадный/линейный проход):**
   - Обычно сортируем отрезки по start (и при равенстве по end).
   - Для слияния сравниваем start текущего отрезка с end последнего добавленного.
   - Для минимального покрытия точками сортируем по end и ставим точку в правый край end текущего непокрытого отрезка.
2. **Два указателя на отрезках:**
   - Ведём указатели i по первому списку и j по второму списку.
   - На каждом шаге анализируем пересечение/взаимное положение текущих отрезков и сдвигаем тот указатель, чей отрезок заканчивается раньше (меньший end).
3. **Метод точек (сканирующая прямая / события):**
   - Превращаем каждый отрезок [start, end] в события начала (+1) и конца (-1) (и при необходимости добавляем события запросов queries).
   - Сортируем события по координате (с аккуратным порядком при равных координатах: начало перед концом для замкнутых отрезков [start, end], или запросы после начал и до концов).
   - Идём слева направо, накапливая текущий баланс активных отрезков.

## Сложность (Big O)
- **Метод отрезков / сканирующая прямая с сортировкой:** время O(n log n) (или O((n + q) log(n + q)) с запросами), память O(n).
- **Два указателя на уже отсортированных списках:** время O(n + m), память O(1) или O(k) на результат.

---

## Решения

### Раздел 1. Метод отрезков

#### 1.1. Слияние пересекающихся отрезков
- Идея: сортируем по start. Берём первый отрезок в результат; для каждого следующего если curr[0] <= last[1], обновляем last[1] = Math.max(last[1], curr[1]), иначе пушим копию curr.
- Сложность: время O(n log n), память O(n).

    function mergeIntervals(intervals) {
      if (!Array.isArray(intervals) || intervals.length === 0) return [];
      const sorted = intervals
        .map(([s, e]) => [s, e])
        .sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));

      const merged = [sorted[0]];
      for (let i = 1; i < sorted.length; i++) {
        const [s, e] = sorted[i];
        const last = merged[merged.length - 1];
        if (s <= last[1]) {
          if (e > last[1]) last[1] = e;
        } else {
          merged.push([s, e]);
        }
      }
      return merged;
    }

#### 1.2. Вставка и слияние нового отрезка
- Идея: разбиваем на три фазы — отрезки строго левее newInterval (end < newStart), пересекающиеся с newInterval (start <= newEnd), которые сливаем расширяя [newStart, newEnd], и отрезки строго правее (start > newEnd).
- Сложность: время O(n), память O(n).

    function insertInterval(intervals, newInterval) {
      let [ns, ne] = newInterval;
      const res = [];
      let i = 0;
      const n = intervals.length;

      while (i < n && intervals[i][1] < ns) {
        res.push([intervals[i][0], intervals[i][1]]);
        i++;
      }

      while (i < n && intervals[i][0] <= ne) {
        ns = Math.min(ns, intervals[i][0]);
        ne = Math.max(ne, intervals[i][1]);
        i++;
      }
      res.push([ns, ne]);

      while (i < n) {
        res.push([intervals[i][0], intervals[i][1]]);
        i++;
      }
      return res;
    }

#### 1.3. Минимальное число точек для покрытия всех отрезков
- Идея: сортируем отрезки по правому краю end. Ставим первую точку в sorted[0][1]; если следующий отрезок начинается правее текущей точки (start > point), нужна новая точка в end этого отрезка.
- Сложность: время O(n log n), память O(n).

    function minPointsToCoverSegments(segments) {
      if (!segments.length) return 0;
      const sorted = segments
        .map(([s, e]) => [s, e])
        .sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]));

      let points = 1;
      let currentPoint = sorted[0][1];

      for (let i = 1; i < sorted.length; i++) {
        const [s, e] = sorted[i];
        if (s > currentPoint) {
          points++;
          currentPoint = e;
        }
      }
      return points;
    }

#### 1.4. Минимальное число отрезков длины len для покрытия точек
- Идея: для отсортированных points ставим отрезок от текущей непокрытой точки x до x + len, увеличиваем счётчик и пролистываем все точки, которые попадают в [x, x + len].
- Сложность: время O(n) (или O(n log n), если массив points не был отсортирован), память O(1).

    function minSegmentsFixedLen(sortedPoints, len) {
      if (!sortedPoints.length || len < 0) return 0;
      let count = 0;
      let i = 0;
      const n = sortedPoints.length;

      while (i < n) {
        const coverEnd = sortedPoints[i] + len;
        count++;
        i++;
        while (i < n && sortedPoints[i] <= coverEnd) {
          i++;
        }
      }
      return count;
    }

---

### Раздел 2. Два указателя на отрезках

#### 2.1. Пересечение двух списков отрезков
- Идея: указатели i и j идут по firstList и secondList. Пересечение [lo, hi] равно [Math.max(a1, b1), Math.min(a2, b2)]; если lo <= hi, добавляем в ответ. Сдвигаем тот указатель, у которого меньше правый край (a2 < b2 -> i++, иначе j++).
- Сложность: время O(n + m), память O(n + m) для результата.

    function intervalIntersection(firstList, secondList) {
      const res = [];
      let i = 0;
      let j = 0;

      while (i < firstList.length && j < secondList.length) {
        const [a1, a2] = firstList[i];
        const [b1, b2] = secondList[j];

        const lo = Math.max(a1, b1);
        const hi = Math.min(a2, b2);
        if (lo <= hi) {
          res.push([lo, hi]);
        }

        if (a2 < b2) i++;
        else j++;
      }
      return res;
    }

#### 2.2. Суммарная длина объединения двух отсортированных списков отрезков
- Идея: двумя указателями выбираем следующий отрезок с меньшим start из listA или listB и передаём в логику слияния/подсчёта суммарной длины без пересечений.
- Сложность: время O(n + m), память O(1).

    function unionLengthTwoLists(listA, listB) {
      let i = 0;
      let j = 0;
      let totalLen = 0;
      let curStart = null;
      let curEnd = null;

      function pushSeg(s, e) {
        if (curStart === null) {
          curStart = s;
          curEnd = e;
        } else if (s <= curEnd) {
          if (e > curEnd) curEnd = e;
        } else {
          totalLen += curEnd - curStart;
          curStart = s;
          curEnd = e;
        }
      }

      while (i < listA.length && j < listB.length) {
        if (listA[i][0] <= listB[j][0]) {
          pushSeg(listA[i][0], listA[i][1]);
          i++;
        } else {
          pushSeg(listB[j][0], listB[j][1]);
          j++;
        }
      }
      while (i < listA.length) {
        pushSeg(listA[i][0], listA[i][1]);
        i++;
      }
      while (j < listB.length) {
        pushSeg(listB[j][0], listB[j][1]);
        j++;
      }

      if (curStart !== null) {
        totalLen += curEnd - curStart;
      }
      return totalLen;
    }

#### 2.3. Ближайшая пара отрезков между двумя списками
- Идея: двумя указателями двигаемся по отсортированным спискам. Если a2 >= b1 и b2 >= a1 — пересечение, дистанция 0. Иначе дистанция равна b1 - a2 (если a2 < b1) или a1 - b2 (если b2 < a1), обновляем минимум и двигаем указатель отрезка, который закончился раньше.
- Сложность: время O(n + m), память O(1).

    function minDistanceBetweenLists(firstList, secondList) {
      let i = 0;
      let j = 0;
      let best = Infinity;

      while (i < firstList.length && j < secondList.length) {
        const [a1, a2] = firstList[i];
        const [b1, b2] = secondList[j];

        if (a2 < b1) {
          best = Math.min(best, b1 - a2);
          i++;
        } else if (b2 < a1) {
          best = Math.min(best, a1 - b2);
          j++;
        } else {
          return 0;
        }
      }
      return best === Infinity ? -1 : best;
    }

---

### Раздел 3. Метод точек

#### 3.1. Сколько отрезков покрывает каждую точку (запросы)
- Идея: создаём события начала отрезка (pos: start, type: 1), события запросов (pos: q, type: 2, idx) и события конца отрезка (pos: end, type: 3). Сортируем по pos, а при равенстве pos — сначала открытия (1), затем запросы (2), затем закрытия (3), чтобы замкнутый интервал [start, end] учитывал концы.
- Сложность: время O((n + q) log(n + q)), память O(n + q).

    function countSegmentsCoveringPoints(segments, queries) {
      const events = [];
      for (const [s, e] of segments) {
        events.push({ pos: s, kind: 1 });
        events.push({ pos: e, kind: 3 });
      }
      for (let idx = 0; idx < queries.length; idx++) {
        events.push({ pos: queries[idx], kind: 2, idx });
      }

      events.sort((a, b) => (a.pos !== b.pos ? a.pos - b.pos : a.kind - b.kind));

      let active = 0;
      const ans = new Array(queries.length);

      for (const ev of events) {
        if (ev.kind === 1) active++;
        else if (ev.kind === 3) active--;
        else ans[ev.idx] = active;
      }
      return ans;
    }

#### 3.2. Максимальное число одновременно пересекающихся отрезков
- Идея: раскладываем отрезки на события +1 в start и -1 в end. Сортируем по координате; при одинаковой координате для замкнутых отрезков ставим +1 перед -1. Идём по событиям, накапливая active и обновляя maxActive.
- Сложность: время O(n log n), память O(n).

    function maxOverlapSegments(segments) {
      const events = [];
      for (const [s, e] of segments) {
        events.push([s, 1]);
        events.push([e, -1]);
      }
      events.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : b[1] - a[1]));

      let active = 0;
      let best = 0;
      for (const [, delta] of events) {
        active += delta;
        if (active > best) best = active;
      }
      return best;
    }

#### 3.3. Суммарная длина покрытия прямой отрезками
- Идея: на событиях +1 (в start) и -1 (в end) при переходе от предыдущей координаты prevPos к текущей pos, если active > 0, прибавляем (pos - prevPos) * 1 к длине покрытия.
- Сложность: время O(n log n), память O(n).

    function totalCoveredLength(segments) {
      if (!segments.length) return 0;
      const events = [];
      for (const [s, e] of segments) {
        if (e > s) {
          events.push([s, 1]);
          events.push([e, -1]);
        }
      }
      if (!events.length) return 0;
      events.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));

      let active = 0;
      let covered = 0;
      let prevPos = events[0][0];

      for (const [pos, delta] of events) {
        if (active > 0 && pos > prevPos) {
          covered += pos - prevPos;
        }
        active += delta;
        prevPos = pos;
      }
      return covered;
    }
