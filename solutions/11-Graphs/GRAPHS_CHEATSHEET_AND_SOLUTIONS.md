# Графы — Шпаргалка, Big O и решения (JavaScript)

## Ключевые понятия и выбор алгоритма

1. **Представление графа в JS:**
   - **Список смежности (`Map` или объект массивов):** экономит память на разреженных графах (`E << V^2`), быстрый перебор соседей вершины.
   - Для взвешенных рёбер храним пары `[neighbor, weight]` или объекты `{ to, weight }`.
2. **Обход компонент связности:**
   - Запускаем DFS/BFS из каждой непосещённой вершины `v` (`!visited.has(v)`). Один запуск обходит ровно одну компоненту связности.
3. **Кратчайший путь — какой алгоритм брать:**
   - **Все рёбра равны / невзвешенный граф:** `BFS` — первый приход в вершину гарантирует кратчайший путь по числу рёбер за `O(V + E)`.
   - **Взвешенный граф, веса `>= 0`:** алгоритм Дейкстры (`O((V + E) log V)` с бинарной кучей/приоритетной очередью; в приведённой ниже базовой реализации на JS для простоты и автономности показан вариант с выбором минимума за `O(V^2 + E)` — в продакшене/на больших графах подключай MinHeap).
   - **Есть отрицательные веса рёбер:** алгоритм Беллмана-Форда (`O(V * E)`). Позволяет отловить цикл отрицательного веса (на `V`-й итерации релаксации).
4. **Порядок зависимости (DAG — ориентированный ациклический граф):**
   - **Алгоритм Кана:** считаем `inDegree[v]` (сколько рёбер входит в `v`), кладём в очередь вершины с `inDegree === 0`, снимаем вершину, добавляем в ответ и уменьшаем `inDegree` соседей. Если в ответе меньше `V` вершин — есть цикл.
   - **DFS с состояниями `0 / 1 / 2`:** встреча вершины в состоянии `1` означает цикл.

## Сложность (Big O)
- **DFS / BFS / Компоненты связности / Алгоритм Кана:** время `O(V + E)`, память `O(V + E)` (с учётом списка смежности и `visited`/очереди).
- **Дейкстра:** `O((V + E) log V)` с кучей или `O(V^2 + E)` с линейным поиском минимума, память `O(V + E)`.
- **Беллман-Форд:** время `O(V * E)`, память `O(V + E)`.

---

## Решения

### Раздел 1. Построение графов и базовая работа с ними на JS

#### 1.1. Класс Graph на списках смежности
- Идея: используем `Map` для хранения списка смежности (`vertex -> Array<{ to, weight }>`). Для неориентированного графа добавляем ребро в обе стороны.
- Сложность: `addVertex` — `O(1)`, `addEdge` — `O(1)`, память `O(V + E)`.

    class Graph {
      constructor() {
        this.adj = new Map();
      }

      addVertex(v) {
        if (!this.adj.has(v)) {
          this.adj.set(v, []);
        }
      }

      addEdge(u, v, weight = 1, directed = false) {
        this.addVertex(u);
        this.addVertex(v);
        this.adj.get(u).push({ to: v, weight });
        if (!directed) {
          this.adj.get(v).push({ to: u, weight });
        }
      }

      neighbors(v) {
        return this.adj.get(v) || [];
      }

      vertices() {
        return Array.from(this.adj.keys());
      }
    }

#### 1.2. Построение из списка рёбер и обходы DFS / BFS
- Идея: собираем `Map` смежности по массиву рёбер; в `dfs` используем стек/рекурсию и `visited`, в `bfs` — очередь с индексом `head` и `visited` (помечаем вершину при добавлении в очередь, чтобы не класть дубликаты).
- Сложность: построение и обход — время `O(V + E)`, память `O(V + E)`.

    function buildAdjList(n, edges, directed = false) {
      const adj = new Map();
      for (let i = 0; i < n; i++) adj.set(i, []);
      for (const edge of edges) {
        const [u, v, weight = 1] = edge;
        if (!adj.has(u)) adj.set(u, []);
        if (!adj.has(v)) adj.set(v, []);
        adj.get(u).push({ to: v, weight });
        if (!directed) {
          adj.get(v).push({ to: u, weight });
        }
      }
      return adj;
    }

    function dfsTraversal(adj, start) {
      const visited = new Set();
      const order = [];

      function dfs(u) {
        if (!adj.has(u) || visited.has(u)) return;
        visited.add(u);
        order.push(u);
        for (const { to } of adj.get(u)) {
          dfs(to);
        }
      }

      dfs(start);
      return order;
    }

    function bfsTraversal(adj, start) {
      if (!adj.has(start)) return [];
      const visited = new Set([start]);
      const queue = [start];
      let head = 0;
      const order = [];

      while (head < queue.length) {
        const u = queue[head++];
        order.push(u);
        for (const { to } of adj.get(u)) {
          if (!visited.has(to)) {
            visited.add(to);
            queue.push(to);
          }
        }
      }

      return order;
    }

---

### Раздел 2. Обход компонент связности

#### 2.1. Количество компонент связности в неориентированном графе
- Идея: строим список смежности для `0..n-1`. Проходим `i` от `0` до `n - 1`: если `i` ещё не посещена, увеличиваем `components` и запускаем обход, помечая всю достижимую компоненту.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function countConnectedComponents(n, edges) {
      const adj = buildAdjList(n, edges, false);
      const visited = new Set();
      let components = 0;

      for (let i = 0; i < n; i++) {
        if (!visited.has(i)) {
          components++;
          const stack = [i];
          visited.add(i);
          while (stack.length > 0) {
            const u = stack.pop();
            for (const { to } of adj.get(u)) {
              if (!visited.has(to)) {
                visited.add(to);
                stack.push(to);
              }
            }
          }
        }
      }

      return components;
    }

#### 2.2. Максимальный размер компоненты в сетке
- Идея: клетки со значением `1` (или `'1'`) образуют граф с 4 направлениями. Помечаем посещённые клетки в матрице/Set и для каждой новой компоненты считаем её размер через BFS/DFS.
- Сложность: время `O(R * C)`, память `O(R * C)`.

    function maxComponentArea(grid) {
      const rows = grid.length;
      const cols = rows > 0 ? grid[0].length : 0;
      let best = 0;
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] === 1 || grid[r][c] === '1') {
            grid[r][c] = 0;
            let area = 1;
            const queue = [[r, c]];
            let head = 0;

            while (head < queue.length) {
              const [cr, cc] = queue[head++];
              for (const [dr, dc] of dirs) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (
                  nr >= 0 &&
                  nr < rows &&
                  nc >= 0 &&
                  nc < cols &&
                  (grid[nr][nc] === 1 || grid[nr][nc] === '1')
                ) {
                  grid[nr][nc] = 0;
                  area++;
                  queue.push([nr, nc]);
                }
              }
            }

            if (area > best) best = area;
          }
        }
      }

      return best;
    }

#### 2.3. Проверка графа на двудольность
- Идея: красим вершины в два цвета (`0` и `1`) через BFS в каждой компоненте. Если сосед уже покрашен в тот же цвет, что и текущая вершина — граф не двудольный.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function isBipartite(n, edges) {
      const adj = buildAdjList(n, edges, false);
      const color = new Array(n).fill(-1);

      for (let start = 0; start < n; start++) {
        if (color[start] !== -1) continue;
        color[start] = 0;
        const queue = [start];
        let head = 0;

        while (head < queue.length) {
          const u = queue[head++];
          const nextColor = 1 - color[u];
          for (const { to } of adj.get(u)) {
            if (color[to] === -1) {
              color[to] = nextColor;
              queue.push(to);
            } else if (color[to] === color[u]) {
              return false;
            }
          }
        }
      }

      return true;
    }

---

### Раздел 3. Кратчайший путь

#### 3.1. Кратчайший путь в невзвешенном графе (BFS)
- Идея: BFS обходит вершины по слоям расстояний (`0, 1, 2, ...`). Первый раз достигнув `target`, возвращаем его дистанцию.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function shortestPathUnweighted(n, edges, start, target, directed = false) {
      if (start === target) return 0;
      const adj = buildAdjList(n, edges, directed);
      const dist = new Map([[start, 0]]);
      const queue = [start];
      let head = 0;

      while (head < queue.length) {
        const u = queue[head++];
        const d = dist.get(u);
        for (const { to } of adj.get(u)) {
          if (!dist.has(to)) {
            const nd = d + 1;
            if (to === target) return nd;
            dist.set(to, nd);
            queue.push(to);
          }
        }
      }

      return -1;
    }

#### 3.2. Кратчайший путь при неотрицательных весах (Дейкстра)
- Идея: поддерживаем массив кратчайших дистанций `dist` (изначально `Infinity`, `dist[src] = 0`) и множество/массив посещённых вершин. На каждом шаге выбираем непосещённую вершину `u` с минимальным `dist[u]` и релаксируем исходящие рёбра `(u -> v, w)`: если `dist[u] + w < dist[v]`, обновляем `dist[v]`.
- Сложность: время `O(V^2 + E)` для базовой версии без кучи (`O((V + E) log V)` с MinHeap), память `O(V + E)`.

    function dijkstraAll(n, edges, src, directed = true) {
      const adj = buildAdjList(n, edges, directed);
      const dist = new Array(n).fill(Infinity);
      const done = new Array(n).fill(false);
      dist[src] = 0;

      for (let step = 0; step < n; step++) {
        let u = -1;
        let bestDist = Infinity;
        for (let i = 0; i < n; i++) {
          if (!done[i] && dist[i] < bestDist) {
            bestDist = dist[i];
            u = i;
          }
        }
        if (u === -1) break;
        done[u] = true;

        for (const { to, weight } of adj.get(u)) {
          if (weight < 0) {
            throw new Error('Dijkstra requires non-negative edge weights');
          }
          if (!done[to] && dist[u] + weight < dist[to]) {
            dist[to] = dist[u] + weight;
          }
        }
      }

      return dist;
    }

#### 3.3. Отрицательные веса и цикл отрицательного веса (Беллман-Форд)
- Идея: делаем `V - 1` проходов по всем рёбрам `[u, v, w]`, обновляя `dist[v] = Math.min(dist[v], dist[u] + w)` при `dist[u] !== Infinity`. Затем делаем ещё один проход: если какое-то расстояние всё ещё уменьшается, достижим цикл отрицательного веса.
- Сложность: время `O(V * E)`, память `O(V)`.

    function bellmanFord(n, edges, src) {
      const dist = new Array(n).fill(Infinity);
      dist[src] = 0;

      for (let i = 0; i < n - 1; i++) {
        let changed = false;
        for (const [u, v, w] of edges) {
          if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            changed = true;
          }
        }
        if (!changed) break;
      }

      let hasNegativeCycle = false;
      for (const [u, v, w] of edges) {
        if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
          hasNegativeCycle = true;
          break;
        }
      }

      return { dist, hasNegativeCycle };
    }

---

### Раздел 4. Порядок зависимости

#### 4.1. Топологический порядок через алгоритм Кана (in-degree)
- Идея: для каждой зависимости `[course, prereq]` строим направленное ребро `prereq -> course` и увеличиваем `inDegree[course]`. Кладём в очередь все вершины с `inDegree === 0`. Достаём `u`, пишем в `order` и уменьшаем `inDegree` соседей; при достижении `0` добавляем соседа в очередь. Если `order.length !== numCourses`, есть цикл — возвращаем `[]`.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function topologicalSortKahn(numCourses, prerequisites) {
      const adj = Array.from({ length: numCourses }, () => []);
      const inDegree = new Array(numCourses).fill(0);

      for (const [course, prereq] of prerequisites) {
        adj[prereq].push(course);
        inDegree[course]++;
      }

      const queue = [];
      for (let i = 0; i < numCourses; i++) {
        if (inDegree[i] === 0) queue.push(i);
      }

      let head = 0;
      const order = [];

      while (head < queue.length) {
        const u = queue[head++];
        order.push(u);
        for (const v of adj[u]) {
          inDegree[v]--;
          if (inDegree[v] === 0) {
            queue.push(v);
          }
        }
      }

      return order.length === numCourses ? order : [];
    }

#### 4.2. Проверка возможности выполнения задач через DFS (0 / 1 / 2)
- Идея: `0` — не посещена, `1` — активна в текущем стеке вызова, `2` — завершена. Если из вершины ведёт ребро в узел со статусом `1`, найден цикл.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function canFinishCoursesDFS(numCourses, prerequisites) {
      const adj = Array.from({ length: numCourses }, () => []);
      for (const [course, prereq] of prerequisites) {
        adj[prereq].push(course);
      }

      // 0 = unvisited, 1 = visiting (in stack), 2 = visited
      const state = new Array(numCourses).fill(0);

      function hasCycle(u) {
        state[u] = 1;
        for (const v of adj[u]) {
          if (state[v] === 1) return true;
          if (state[v] === 0 && hasCycle(v)) return true;
        }
        state[u] = 2;
        return false;
      }

      for (let i = 0; i < numCourses; i++) {
        if (state[i] === 0 && hasCycle(i)) {
          return false;
        }
      }

      return true;
    }

#### 4.3. Порядок сборки и список узлов, заблокированных циклом
- Идея: запускаем алгоритм Кана; все вершины, не попавшие в `order` (с ненулевым остатком `inDegree`), не смогли разрешить зависимости из-за цикла или зависимости от цикла.
- Сложность: время `O(V + E)`, память `O(V + E)`.

    function buildOrderWithCycleReport(nodes, edges) {
      // edge [dep, target]: target зависит от dep (dep -> target)
      const adj = new Map();
      const inDegree = new Map();

      for (const node of nodes) {
        adj.set(node, []);
        inDegree.set(node, 0);
      }

      for (const [dep, target] of edges) {
        if (!adj.has(dep)) {
          adj.set(dep, []);
          inDegree.set(dep, 0);
        }
        if (!adj.has(target)) {
          adj.set(target, []);
          inDegree.set(target, 0);
        }
        adj.get(dep).push(target);
        inDegree.set(target, inDegree.get(target) + 1);
      }

      const queue = [];
      for (const [node, deg] of inDegree.entries()) {
        if (deg === 0) queue.push(node);
      }

      let head = 0;
      const order = [];
      while (head < queue.length) {
        const u = queue[head++];
        order.push(u);
        for (const v of adj.get(u)) {
          const nextDeg = inDegree.get(v) - 1;
          inDegree.set(v, nextDeg);
          if (nextDeg === 0) queue.push(v);
        }
      }

      const blocked = [];
      for (const [node, deg] of inDegree.entries()) {
        if (deg > 0) blocked.push(node);
      }

      return {
        order,
        hasCycle: blocked.length > 0,
        blocked,
      };
    }
