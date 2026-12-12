# Деревья — Шпаргалка, Big O и решения (JavaScript)

## Сверху вниз vs Снизу вверх

1. **Сверху вниз (Top-Down, часто перекликается с Pre-order):**
   - Родитель передаёт потомкам состояние сверху: текущую глубину, накопленную сумму на пути, допустимый интервал [min, max] или максимум на пути.
   - Ответ либо собирается в листьях/аккумуляторе, либо возвращается наверх как булев/числовой итог ветки.
2. **Снизу вверх (Bottom-Up, часто перекликается с Post-order):**
   - Сначала рекурсивно вычисляем данные для левого и правого поддерева, затем в текущем узле комбинируем их (`leftRes`, `rightRes`) и возвращаем результат родителю.
   - Идеально для метрик поддерева (высота, размер, сумма поддерева, диаметр, LCA).
3. **Нюансы JavaScript:**
   - В JS ссылки на объекты (`TreeNode`) передаются по значению ссылки: при обходе массивов путей в Top-Down либо копируй путь (`[...path]`), либо делай `push` перед рекурсией и `pop` при выходе (`backtrack`).
   - В BFS по уровням используйте очередь с индексом `head` (а не `Array.shift()` на каждом шаге), чтобы сохранить линейное время `O(n)`.

## Сложность (Big O)
- **Обход дерева из n узлов (DFS / BFS):** время `O(n)`, память `O(h)` для рекурсивного стека (где `h` — высота дерева: `O(log n)` для сбалансированного и `O(n)` для вырожденного дерева) или `O(w)` для очереди BFS (где `w` — максимальная ширина уровня).

---

## Решения

### Раздел 1. Построение деревьев и базовая работа с ними на JS

#### 1.1. TreeNode, сборка из level-order массива и BFS по уровням
- Идея: для `buildTreeFromLevelOrder` кладём корень в очередь и на каждом шаге берём пару следующих элементов массива для левого и правого потомка. Для `levelOrderTraversal` на каждой итерации фиксируем `levelSize = queue.length` и обрабатываем ровно один уровень.
- Сложность: время `O(n)`, память `O(n)`.

    class TreeNode {
      constructor(val, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
      }
    }

    function buildTreeFromLevelOrder(arr) {
      if (!Array.isArray(arr) || arr.length === 0 || arr[0] === null || arr[0] === undefined) {
        return null;
      }

      const root = new TreeNode(arr[0]);
      const queue = [root];
      let head = 0;
      let i = 1;

      while (head < queue.length && i < arr.length) {
        const cur = queue[head++];

        if (i < arr.length) {
          if (arr[i] !== null && arr[i] !== undefined) {
            cur.left = new TreeNode(arr[i]);
            queue.push(cur.left);
          }
          i++;
        }

        if (i < arr.length) {
          if (arr[i] !== null && arr[i] !== undefined) {
            cur.right = new TreeNode(arr[i]);
            queue.push(cur.right);
          }
          i++;
        }
      }

      return root;
    }

    function levelOrderTraversal(root) {
      if (!root) return [];
      const levels = [];
      const queue = [root];
      let head = 0;

      while (head < queue.length) {
        const levelSize = queue.length - head;
        const levelVals = [];

        for (let i = 0; i < levelSize; i++) {
          const node = queue[head++];
          levelVals.push(node.val);
          if (node.left) queue.push(node.left);
          if (node.right) queue.push(node.right);
        }

        levels.push(levelVals);
      }

      return levels;
    }

#### 1.2. BST: вставка, поиск и проверка валидности
- Идея: в BST при вставке/поиске идём влево при `val < node.val` и вправо при `val > node.val`. При проверке `isValidBST` прокидываем сверху вниз допустимые границы `(minVal, maxVal)`.
- Сложность: вставка/поиск `O(h)` (в среднем `O(log n)`, в худшем `O(n)`); проверка валидности `O(n)` по времени и `O(h)` по памяти.

    function insertIntoBST(root, val) {
      if (!root) return new TreeNode(val);
      if (val < root.val) {
        root.left = insertIntoBST(root.left, val);
      } else if (val > root.val) {
        root.right = insertIntoBST(root.right, val);
      }
      return root;
    }

    function searchInBST(root, val) {
      let cur = root;
      while (cur !== null) {
        if (val === cur.val) return cur;
        cur = val < cur.val ? cur.left : cur.right;
      }
      return null;
    }

    function isValidBST(root, minVal = -Infinity, maxVal = Infinity) {
      if (!root) return true;
      if (root.val <= minVal || root.val >= maxVal) return false;
      return (
        isValidBST(root.left, minVal, root.val) &&
        isValidBST(root.right, root.val, maxVal)
      );
    }

#### 1.3. Обходы Pre-order, In-order и Post-order
- Идея: отличаются порядком посещения самого узла относительно левого и правого потомков: Pre-order (`node -> left -> right`), In-order (`left -> node -> right`), Post-order (`left -> right -> node`).
- Сложность: время `O(n)`, память `O(h)`.

    function preOrder(root, out = []) {
      if (!root) return out;
      out.push(root.val);
      preOrder(root.left, out);
      preOrder(root.right, out);
      return out;
    }

    function inOrder(root, out = []) {
      if (!root) return out;
      inOrder(root.left, out);
      out.push(root.val);
      inOrder(root.right, out);
      return out;
    }

    function postOrder(root, out = []) {
      if (!root) return out;
      postOrder(root.left, out);
      postOrder(root.right, out);
      out.push(root.val);
      return out;
    }

---

### Раздел 2. Сверху вниз (Top-Down)

#### 2.1. Максимальная глубина дерева
- Идея: спускаем текущую глубину `depth` сверху вниз; на пустом узле возвращаем текущую глубину, иначе берём максимум из левого и правого поддерева с `depth + 1`.
- Сложность: время `O(n)`, память `O(h)`.

    function maxDepthTopDown(root, depth = 0) {
      if (!root) return depth;
      const leftDepth = maxDepthTopDown(root.left, depth + 1);
      const rightDepth = maxDepthTopDown(root.right, depth + 1);
      return Math.max(leftDepth, rightDepth);
    }

#### 2.2. Путь от корня до листа с суммой targetSum
- Идея: передаём сверху вниз оставшуюся сумму `remaining = targetSum - node.val`. Проверяем целевое значение только в листе (`!node.left && !node.right`).
- Сложность: время `O(n)`, память `O(h)`.

    function hasPathSum(root, targetSum) {
      if (!root) return false;
      const nextRem = targetSum - root.val;
      if (!root.left && !root.right) {
        return nextRem === 0;
      }
      return hasPathSum(root.left, nextRem) || hasPathSum(root.right, nextRem);
    }

#### 2.3. Все пути корень-лист и «хорошие» узлы
- Идея: в `binaryTreePaths` накапливаем путь сверху вниз и фиксируем строку в листе; в `countGoodNodes` передаём вниз `maxSoFar` на пути от корня и считаем узел хорошим, если `node.val >= maxSoFar`.
- Сложность: время `O(n)` (или `O(n^2)` при склейке путей), память `O(h)`.

    function binaryTreePaths(root) {
      const paths = [];
      if (!root) return paths;

      function dfs(node, curPath) {
        curPath.push(String(node.val));
        if (!node.left && !node.right) {
          paths.push(curPath.join('->'));
        } else {
          if (node.left) dfs(node.left, curPath);
          if (node.right) dfs(node.right, curPath);
        }
        curPath.pop();
      }

      dfs(root, []);
      return paths;
    }

    function countGoodNodes(root, maxSoFar = -Infinity) {
      if (!root) return 0;
      const isGood = root.val >= maxSoFar ? 1 : 0;
      const nextMax = Math.max(maxSoFar, root.val);
      return (
        isGood +
        countGoodNodes(root.left, nextMax) +
        countGoodNodes(root.right, nextMax)
      );
    }

---

### Раздел 3. Снизу вверх (Bottom-Up)

#### 3.1. Проверка сбалансированности дерева за один проход
- Идея: рекурсивная функция возвращает высоту поддерева (в рёбрах/узлах), а при обнаружении разбалансировки (`Math.abs(leftH - rightH) > 1`) возвращает `-1` как сигнал ошибки, который всплывает наверх без лишних вычислений.
- Сложность: время `O(n)`, память `O(h)`.

    function isBalanced(root) {
      function checkHeight(node) {
        if (!node) return 0;
        const leftH = checkHeight(node.left);
        if (leftH === -1) return -1;

        const rightH = checkHeight(node.right);
        if (rightH === -1) return -1;

        if (Math.abs(leftH - rightH) > 1) return -1;
        return 1 + Math.max(leftH, rightH);
      }

      return checkHeight(root) !== -1;
    }

#### 3.2. Диаметр бинарного дерева
- Идея: снизу вверх получаем глубины левого и правого поддеревьев `leftDepth` и `rightDepth`, обновляем глобальный `diameter = Math.max(diameter, leftDepth + rightDepth)` и возвращаем родителю `1 + Math.max(leftDepth, rightDepth)`.
- Сложность: время `O(n)`, память `O(h)`.

    function diameterOfBinaryTree(root) {
      let maxDiameter = 0;

      function depth(node) {
        if (!node) return 0;
        const leftD = depth(node.left);
        const rightD = depth(node.right);
        if (leftD + rightD > maxDiameter) {
          maxDiameter = leftD + rightD;
        }
        return 1 + Math.max(leftD, rightD);
      }

      depth(root);
      return maxDiameter;
    }

#### 3.3. Наименьший общий предок (LCA)
- Идея: идём снизу вверх. Если текущий узел `null`, `p` или `q`, возвращаем его. Получаем `left = lowestCommonAncestor(node.left, p, q)` и `right = lowestCommonAncestor(node.right, p, q)`. Если оба не `null`, текущий `node` — точка встречи (LCA); иначе возвращаем непустой результат.
- Сложность: время `O(n)`, память `O(h)`.

    function lowestCommonAncestor(root, p, q) {
      if (!root || root === p || root === q) return root;

      const left = lowestCommonAncestor(root.left, p, q);
      const right = lowestCommonAncestor(root.right, p, q);

      if (left !== null && right !== null) return root;
      return left !== null ? left : right;
    }
