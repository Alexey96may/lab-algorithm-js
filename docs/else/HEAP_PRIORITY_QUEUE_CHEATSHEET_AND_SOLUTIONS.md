# Куча и приоритетная очередь — Шпаргалка, Big O и решения (JavaScript)

## Формулы индексов в бинарной куче на массиве (0-based)

1. **Родитель узла `i`:** `Math.floor((i - 1) / 2)` (или `((i - 1) >> 1)`).
2. **Левый потомок `i`:** `2 * i + 1`.
3. **Правый потомок `i`:** `2 * i + 2`.
4. **Инвариант кучи:** для любой пары родитель-потомок выполняется `compare(parent, child) <= 0`:
   - для MinHeap: `compare = (a, b) => a - b` (в корне `heap[0]` лежит минимум);
   - для MaxHeap: `compare = (a, b) => b - a` (в корне `heap[0]` лежит максимум).
5. **Почему `heapify` снизу вверх работает за O(n):** большинство узлов находятся близко к листьям и просеиваются на небольшую глубину; сумма высот всех узлов дерева сходится к `O(n)`.

## Сложность (Big O)
- **`peek()`:** время `O(1)`, память `O(1)`.
- **`push(val)` / `pop()`:** время `O(log n)`, память `O(1)` (на операцию).
- **Построение кучи из `n` элементов (`heapify`):** время `O(n)`, память `O(n)` при хранении массива кучи.
- **Топ-K через кучу размера `k` на `n` элементах:** время `O(n log k)`, память `O(k)`.
- **Дейкстра с MinHeap:** время `O((V + E) log V)`, память `O(V + E)`.

---

## Решения

### Раздел 1. Базовая куча на массиве в JS

#### 1.1. Универсальный класс BinaryHeap с компаратором
- Идея: храним элементы в `this.data = []`. При `push` кладём в конец и делаем `siftUp`; при `pop` забираем корень (`data[0]`), переносим последний элемент в `data[0]` и делаем `siftDown`.
- Сложность: `push` и `pop` — время `O(log n)`, `peek` и `size` — `O(1)`.

    class BinaryHeap {
      constructor(compare = (a, b) => a - b, initialItems = []) {
        this.compare = compare;
        this.data = [];
        if (initialItems.length > 0) {
          this.buildFromArray(initialItems);
        }
      }

      size() {
        return this.data.length;
      }

      isEmpty() {
        return this.data.length === 0;
      }

      peek() {
        return this.data.length > 0 ? this.data[0] : undefined;
      }

      push(val) {
        this.data.push(val);
        this._siftUp(this.data.length - 1);
      }

      pop() {
        if (this.data.length === 0) return undefined;
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length > 0) {
          this.data[0] = last;
          this._siftDown(0);
        }
        return top;
      }

      buildFromArray(items) {
        this.data = [...items];
        for (let i = Math.floor(this.data.length / 2) - 1; i >= 0; i--) {
          this._siftDown(i);
        }
      }

      _siftUp(idx) {
        while (idx > 0) {
          const parent = Math.floor((idx - 1) / 2);
          if (this.compare(this.data[idx], this.data[parent]) < 0) {
            [this.data[idx], this.data[parent]] = [this.data[parent], this.data[idx]];
            idx = parent;
          } else {
            break;
          }
        }
      }

      _siftDown(idx) {
        const n = this.data.length;
        while (true) {
          const left = 2 * idx + 1;
          const right = 2 * idx + 2;
          let best = idx;

          if (left < n && this.compare(this.data[left], this.data[best]) < 0) {
            best = left;
          }
          if (right < n && this.compare(this.data[right], this.data[best]) < 0) {
            best = right;
          }
          if (best !== idx) {
            [this.data[idx], this.data[best]] = [this.data[best], this.data[idx]];
            idx = best;
          } else {
            break;
          }
        }
      }
    }

#### 1.2. Построение кучи за O(n) и проверка инварианта
- Идея: `buildFromArray` уже просеивает узлы от `floor(n / 2) - 1` вниз к `0`. Для самопроверки `isValidHeap` проходим родителей `0 .. floor((n - 2) / 2)` и проверяем каждого потомка.
- Сложность: построение — время `O(n)`, проверка — `O(n)`, память `O(n)` на копию данных.

    function isValidHeap(heap) {
      const { data, compare } = heap;
      const n = data.length;
      for (let i = 0; i < n; i++) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && compare(data[i], data[left]) > 0) return false;
        if (right < n && compare(data[i], data[right]) > 0) return false;
      }
      return true;
    }

---

### Раздел 2. Типовые задачи на кучу

#### 2.1. K-й наибольший элемент в массиве
- Идея: держим `MinHeap` (`(a, b) => a - b`) размером до `k`. Когда размер превышает `k`, выкидываем минимум — в куче остаются `k` самых больших элементов, а её вершина `peek()` равна k-му наибольшему.
- Сложность: время `O(n log k)`, память `O(k)`.

    function findKthLargest(nums, k) {
      const minHeap = new BinaryHeap((a, b) => a - b);
      for (const x of nums) {
        minHeap.push(x);
        if (minHeap.size() > k) {
          minHeap.pop();
        }
      }
      return minHeap.peek();
    }

#### 2.2. Топ-K самых частых элементов
- Идея: считаем частоты элементов в `Map`, затем прогоняем пары `[item, freq]` через `MinHeap` по частоте `a[1] - b[1]` размером до `k`.
- Сложность: время `O(n + U log k)`, где `U` — число уникальных элементов; память `O(U + k)`.

    function topKFrequent(nums, k) {
      const freq = new Map();
      for (const x of nums) {
        freq.set(x, (freq.get(x) || 0) + 1);
      }

      const minHeap = new BinaryHeap((a, b) => a[1] - b[1]);
      for (const entry of freq.entries()) {
        minHeap.push(entry);
        if (minHeap.size() > k) {
          minHeap.pop();
        }
      }

      const res = [];
      while (!minHeap.isEmpty()) {
        res.push(minHeap.pop()[0]);
      }
      return res.reverse();
    }

#### 2.3. Слияние K отсортированных массивов
- Идея: кладём в `MinHeap` первый элемент каждого непустого массива в виде `{ val, arrIdx, elemIdx }`. На каждом шаге достаём минимум, пишем `val` в ответ и, если в этом же массиве есть следующий элемент (`elemIdx + 1 < arrays[arrIdx].length`), кладём его в кучу.
- Сложность: время `O(N log k)`, память `O(k)` для кучи (без учёта выходного массива размера `N`).

    function mergeKSortedArrays(arrays) {
      const heap = new BinaryHeap((a, b) => a.val - b.val);
      for (let arrIdx = 0; arrIdx < arrays.length; arrIdx++) {
        if (arrays[arrIdx] && arrays[arrIdx].length > 0) {
          heap.push({ val: arrays[arrIdx][0], arrIdx, elemIdx: 0 });
        }
      }

      const merged = [];
      while (!heap.isEmpty()) {
        const { val, arrIdx, elemIdx } = heap.pop();
        merged.push(val);
        const nextIdx = elemIdx + 1;
        if (nextIdx < arrays[arrIdx].length) {
          heap.push({ val: arrays[arrIdx][nextIdx], arrIdx, elemIdx: nextIdx });
        }
      }

      return merged;
    }

---

### Раздел 3. Графы и потоки данных

#### 3.1. Быстрый алгоритм Дейкстры на MinHeap
- Идея: в куче храним пары `[dist, vertex]`. Достаём вершину с минимальной текущей дистанцией `d`; если `d > dist[u]`, запись устарела и пропускается. Иначе релаксируем рёбра `(u -> v, w)` и кладём `[nd, v]` в кучу.
- Сложность: время `O((V + E) log V)`, память `O(V + E)`.

    function dijkstraHeap(n, edges, src, directed = true) {
      const adj = Array.from({ length: n }, () => []);
      for (const [u, v, w = 1] of edges) {
        adj[u].push([v, w]);
        if (!directed) adj[v].push([u, w]);
      }

      const dist = new Array(n).fill(Infinity);
      dist[src] = 0;
      const pq = new BinaryHeap((a, b) => a[0] - b[0]);
      pq.push([0, src]);

      while (!pq.isEmpty()) {
        const [d, u] = pq.pop();
        if (d > dist[u]) continue;

        for (const [v, w] of adj[u]) {
          if (w < 0) throw new Error('Negative edge weight is not supported by Dijkstra');
          const nd = d + w;
          if (nd < dist[v]) {
            dist[v] = nd;
            pq.push([nd, v]);
          }
        }
      }

      return dist;
    }

#### 3.2. Медиана в потоке данных через две кучи
- Идея: `low` (`MaxHeap`) хранит меньшую половину чисел, `high` (`MinHeap`) — большую. После добавления числа в `low` переносим его максимум в `high`, чтобы сохранить порядок; если `high` стала больше `low`, возвращаем минимум из `high` в `low`.
- Сложность: `addNum` — время `O(log n)`, `findMedian` — `O(1)`, память `O(n)`.

    class MedianFinder {
      constructor() {
        this.low = new BinaryHeap((a, b) => b - a);  // max-heap (меньшая половина)
        this.high = new BinaryHeap((a, b) => a - b); // min-heap (большая половина)
      }

      addNum(num) {
        this.low.push(num);
        this.high.push(this.low.pop());

        if (this.high.size() > this.low.size()) {
          this.low.push(this.high.pop());
        }
      }

      findMedian() {
        if (this.low.size() === 0) return null;
        if (this.low.size() > this.high.size()) {
          return this.low.peek();
        }
        return (this.low.peek() + this.high.peek()) / 2;
      }
    }
