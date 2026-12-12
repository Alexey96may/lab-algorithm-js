# Система непересекающихся множеств (DSU / Union-Find) — Шпаргалка, Big O и решения (JavaScript)

## Как работает DSU

1. **Массив предков `parent`:** изначально `parent[i] = i` — каждый элемент сам себе корень множества.
2. **Сжатие путей (`find(x)`):** при поиске корня переподвешиваем узлы на пути напрямую к корню (`parent[x] = this.find(parent[x])` или итеративно с выравниванием), чтобы последующие запросы шли почти за константу.
3. **Объединение по размеру / рангу (`union(a, b)`):** находим корни `ra = find(a)` и `rb = find(b)`. Если `ra === rb`, элементы уже в одном множестве (и добавление ребра между ними замыкает цикл). Иначе подвешиваем меньшее множество к большему и уменьшаем `componentsCount`.
4. **Когда DSU лучше DFS/BFS:** отлично подходит, когда рёбра добавляются/обрабатываются по очереди, нужно быстро проверять связность `connected(a, b)` или собирать MST по отсортированным рёбрам. Удалять рёбра «на лету» классический DSU без отката не умеет.

## Сложность (Big O)
- **`find(x)` и `union(a, b)` с path compression + union by rank/size:** амортизированное время `O(α(n))` на операцию, где `α(n)` — обратная функция Аккермана (`<= 4` для любых реальных размеров входных данных, практически `O(1)`).
- **Память:** `O(n)` для хранения массивов `parent` и `size`/`rank`.
- **Алгоритм Краскала на `E` рёбрах:** время `O(E log E)` из-за сортировки рёбер, память `O(V + E)`.

---

## Решения

### Раздел 1. Базовая структура DSU

#### 1.1. Класс DisjointSetUnion (path compression + union by size)
- Идея: `find` рекурсивно находит корень и сжимает путь; `union` всегда присоединяет корень меньшей компоненты к корню большей, сохраняя плоскую структуру деревьев.
- Сложность: `O(α(n))` амортизированно на операцию, память `O(n)`.

    class DisjointSetUnion {
      constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.size = new Array(n).fill(1);
        this.componentsCount = n;
      }

      find(x) {
        if (this.parent[x] !== x) {
          this.parent[x] = this.find(this.parent[x]);
        }
        return this.parent[x];
      }

      union(a, b) {
        const rootA = this.find(a);
        const rootB = this.find(b);
        if (rootA === rootB) return false;

        if (this.size[rootA] < this.size[rootB]) {
          this.parent[rootA] = rootB;
          this.size[rootB] += this.size[rootA];
        } else {
          this.parent[rootB] = rootA;
          this.size[rootA] += this.size[rootB];
        }

        this.componentsCount--;
        return true;
      }

      connected(a, b) {
        return this.find(a) === this.find(b);
      }

      getComponentSize(x) {
        return this.size[this.find(x)];
      }
    }

#### 1.2. Универсальный DSU для произвольных ключей (`KeyedDSU`)
- Идея: храним `parent` и `size` в `Map` по любому ключу (строке, числу и т.д.). Метод `add(key)` регистрирует новый элемент при первом обращении.
- Сложность: `O(α(k))` амортизированно на операцию, память `O(k)`, где `k` — число уникальных ключей.

    class KeyedDSU {
      constructor() {
        this.parent = new Map();
        this.size = new Map();
      }

      add(key) {
        if (!this.parent.has(key)) {
          this.parent.set(key, key);
          this.size.set(key, 1);
        }
      }

      find(key) {
        this.add(key);
        const p = this.parent.get(key);
        if (p !== key) {
          const root = this.find(p);
          this.parent.set(key, root);
          return root;
        }
        return key;
      }

      union(a, b) {
        const rootA = this.find(a);
        const rootB = this.find(b);
        if (rootA === rootB) return false;

        const sizeA = this.size.get(rootA);
        const sizeB = this.size.get(rootB);

        if (sizeA < sizeB) {
          this.parent.set(rootA, rootB);
          this.size.set(rootB, sizeA + sizeB);
        } else {
          this.parent.set(rootB, rootA);
          this.size.set(rootA, sizeA + sizeB);
        }
        return true;
      }
    }

---

### Раздел 2. Графы и циклы через DSU

#### 2.1. Проверка неориентированного графа на цикл
- Идея: перебираем рёбра `[u, v]`. Если `u` и `v` уже имеют общий корень в DSU (`!dsu.union(u, v)`), значит новое ребро соединяет две уже связанные вершины — найден цикл.
- Сложность: время `O(V + E * α(V))`, память `O(V)`.

    function hasCycleUndirectedDSU(n, edges) {
      const dsu = new DisjointSetUnion(n);
      for (const [u, v] of edges) {
        if (!dsu.union(u, v)) {
          return true;
        }
      }
      return false;
    }

#### 2.2. Поиск ребра, замыкающего цикл (Redundant Connection)
- Идея: идём по рёбрам `[u, v]` (при 1-based вершинах сдвигаем индекс на `u - 1`, `v - 1` или берём размер `n + 1`). Первое ребро, концы которого уже в одной компоненте, и замыкает цикл.
- Сложность: время `O(n * α(n))`, память `O(n)`.

    function findRedundantConnection(edges) {
      const n = edges.length;
      const dsu = new DisjointSetUnion(n + 1);
      let redundant = null;

      for (const [u, v] of edges) {
        if (!dsu.union(u, v)) {
          redundant = [u, v];
        }
      }

      return redundant;
    }

#### 2.3. Алгоритм Краскала (вес минимального остовного дерева)
- Идея: сортируем рёбра по возрастанию веса `w`. Проходим отсортированный список и добавляем ребро, если `dsu.union(u, v)` возвращает `true`. В конце проверяем, что осталась ровно `1` компонента связности (`dsu.componentsCount === 1`).
- Сложность: время `O(E log E + E * α(V))`, память `O(V + E)`.

    function kruskalMSTWeight(n, edges) {
      if (n <= 1) return 0;
      const sortedEdges = [...edges].sort((a, b) => a[2] - b[2]);
      const dsu = new DisjointSetUnion(n);
      let totalWeight = 0;
      let edgesUsed = 0;

      for (const [u, v, weight] of sortedEdges) {
        if (dsu.union(u, v)) {
          totalWeight += weight;
          edgesUsed++;
          if (edgesUsed === n - 1) break;
        }
      }

      return dsu.componentsCount === 1 ? totalWeight : -1;
    }

---

### Раздел 3. Прикладные задачи на объединение групп

#### 3.1. Число компонент суши при последовательной активации клеток
- Идея: кодируем клетку `(r, c)` в одномерный индекс `idx = r * cols + c`. При активации новой клетки (если она ещё не активна) увеличиваем число островов на `1` и пытаемся объединить её с уже активными соседями по 4 направлениям: каждый успешный `union` уменьшает число островов на `1`.
- Сложность: время `O(K * α(R * C))`, где `K` — число шагов; память `O(R * C)`.

    function islandCountsOverSteps(rows, cols, positions) {
      const totalCells = rows * cols;
      const parent = Array.from({ length: totalCells }, (_, i) => i);
      const size = new Array(totalCells).fill(1);
      const active = new Uint8Array(totalCells);
      let islands = 0;
      const history = [];

      function find(x) {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      }

      function union(a, b) {
        const ra = find(a);
        const rb = find(b);
        if (ra === rb) return false;
        if (size[ra] < size[rb]) {
          parent[ra] = rb;
          size[rb] += size[ra];
        } else {
          parent[rb] = ra;
          size[ra] += size[rb];
        }
        return true;
      }

      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];

      for (const [r, c] of positions) {
        if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
        const idx = r * cols + c;
        if (!active[idx]) {
          active[idx] = 1;
          islands++;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              const nIdx = nr * cols + nc;
              if (active[nIdx] && union(idx, nIdx)) {
                islands--;
              }
            }
          }
        }
        history.push(islands);
      }

      return history;
    }

#### 3.2. Объединение записей по общим признакам / тегам
- Идея: каждая запись имеет индекс `i` (`0..records.length - 1`). Ведём `Map` вида `tag -> firstRecordIndex`: при встрече уже виденного тега объединяем текущую запись `i` с `tagOwner.get(tag)` через DSU, а затем группируем индексы записей по их корню `dsu.find(i)`.
- Сложность: время `O(M * α(N))`, где `N` — число записей, `M` — общее число тегов; память `O(N + M)`.

    function groupRecordsBySharedTags(records) {
      const n = records.length;
      const dsu = new DisjointSetUnion(n);
      const tagToFirstIdx = new Map();

      for (let i = 0; i < n; i++) {
        const tags = records[i].tags || [];
        for (const tag of tags) {
          if (tagToFirstIdx.has(tag)) {
            dsu.union(i, tagToFirstIdx.get(tag));
          } else {
            tagToFirstIdx.set(tag, i);
          }
        }
      }

      const groupsMap = new Map();
      for (let i = 0; i < n; i++) {
        const root = dsu.find(i);
        if (!groupsMap.has(root)) {
          groupsMap.set(root, []);
        }
        groupsMap.get(root).push(records[i]);
      }

      return Array.from(groupsMap.values());
    }
