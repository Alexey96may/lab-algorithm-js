# Префиксное дерево (Trie) — Шпаргалка, Big O и решения (JavaScript)

## Зачем нужен Trie и как устроен

1. **Узел (`TrieNode`):** каждый узел хранит отображение `символ -> следующий TrieNode` (`Map` или объект) и метаданные: `isEnd` (заканчивается ли здесь слово), `prefixCount` (сколько слов проходит через узел), `wordCount` (сколько раз слово закончилось здесь).
2. **Главный выигрыш:** время `insert`, `search` и `startsWith` зависит только от длины слова/префикса `L`, а не от числа слов `N` в словаре.
3. **Когда Trie особенно выгоден:**
   - много запросов `startsWith(prefix)` или автодополнения по большому словарю;
   - поиск нескольких слов в сетке/тексте (вместо запуска отдельного обхода под каждое слово);
   - задачи на побитовые префиксы (например, XOR — там дерево ветвится по битам `0` и `1`).
4. **Нюанс памяти в JS:** `Map` удобен для произвольных символов/юникода и избегает коллизий с `Object.prototype` (`toString`, `constructor`), но занимает больше памяти, чем компактный массив для латиницы `'a'..'z'`.

## Сложность (Big O)
- **`insert(word)`, `search(word)`, `startsWith(prefix)` для строки длины `L`:** время `O(L)`, память `O(L)` в худшем случае при вставке новых узлов (`O(1)` при поиске).
- **Суммарная память Trie для `N` слов средней длины `L`:** в худшем случае `O(N * L)` узлов (на практике меньше за счёт общих префиксов).

---

## Решения

### Раздел 1. Базовая модель Trie на JS

#### 1.1. Класс Trie (`insert`, `search`, `startsWith`)
- Идея: идём по символам слова/префикса от `root`. При вставке создаём недостающие `TrieNode` и в конце помечаем `cur.isEnd = true`. При поиске при отсутствии символа сразу возвращаем `false`.
- Сложность: время `O(L)`, память `O(L)` при вставке.

    class TrieNode {
      constructor() {
        this.children = new Map();
        this.isEnd = false;
      }
    }

    class Trie {
      constructor() {
        this.root = new TrieNode();
      }

      insert(word) {
        let cur = this.root;
        for (const ch of word) {
          if (!cur.children.has(ch)) {
            cur.children.set(ch, new TrieNode());
          }
          cur = cur.children.get(ch);
        }
        cur.isEnd = true;
      }

      _walk(str) {
        let cur = this.root;
        for (const ch of str) {
          if (!cur.children.has(ch)) return null;
          cur = cur.children.get(ch);
        }
        return cur;
      }

      search(word) {
        const node = this._walk(word);
        return node !== null && node.isEnd;
      }

      startsWith(prefix) {
        return this._walk(prefix) !== null;
      }
    }

#### 1.2. Удаление слова из Trie
- Идея: рекурсивно спускаемся до конца `word`. На обратном пути снимаем `node.isEnd = false` на последнем символе и удаляем дочерний узел из `node.children`, если у потомка `!child.isEnd && child.children.size === 0`.
- Сложность: время `O(L)`, память `O(L)` на стек рекурсии.

    function deleteFromTrie(root, word) {
      function dfs(node, idx) {
        if (!node) return false;
        if (idx === word.length) {
          if (!node.isEnd) return false;
          node.isEnd = false;
          return node.children.size === 0;
        }

        const ch = word[idx];
        const child = node.children.get(ch);
        if (!child) return false;

        const shouldDeleteChild = dfs(child, idx + 1);
        if (shouldDeleteChild) {
          node.children.delete(ch);
        }

        return !node.isEnd && node.children.size === 0;
      }

      dfs(root, 0);
    }

---

### Раздел 2. Поиск, подсчёт и автодополнение

#### 2.1. Подсчёт слов с префиксом и точных совпадений (`TrieCounter`)
- Идея: при вставке нового слова (если оно ещё не добавлено или с учётом кратности) увеличиваем `prefixCount` у каждого пройденного узла и `wordCount` в конечном узле.
- Сложность: `insert`, `countWordsStartingWith`, `countExactWord` — время `O(L)`, память `O(L)` при вставке.

    class CountTrieNode {
      constructor() {
        this.children = new Map();
        this.prefixCount = 0;
        this.wordCount = 0;
      }
    }

    class TrieCounter {
      constructor() {
        this.root = new CountTrieNode();
      }

      insert(word) {
        let cur = this.root;
        for (const ch of word) {
          if (!cur.children.has(ch)) {
            cur.children.set(ch, new CountTrieNode());
          }
          cur = cur.children.get(ch);
          cur.prefixCount++;
        }
        cur.wordCount++;
      }

      countWordsStartingWith(prefix) {
        let cur = this.root;
        for (const ch of prefix) {
          if (!cur.children.has(ch)) return 0;
          cur = cur.children.get(ch);
        }
        return cur.prefixCount;
      }

      countExactWord(word) {
        let cur = this.root;
        for (const ch of word) {
          if (!cur.children.has(ch)) return 0;
          cur = cur.children.get(ch);
        }
        return cur.wordCount;
      }
    }

#### 2.2. Автодополнение по префиксу (до `limit` слов)
- Идея: доходим по `prefix` до нужного узла, затем обходим его поддерево в глубину (сортируя ключи для детерминированного лексикографического порядка) и собираем слова, пока не наберём `limit` штук.
- Сложность: поиск префикса `O(P)`, обход поддерева зависит от числа узлов/слов в ветке до достижения `limit`.

    function autocompletePrefix(trie, prefix, limit = 10) {
      const startNode = trie._walk(prefix);
      if (!startNode || limit <= 0) return [];

      const results = [];
      const chars = prefix.split('');

      function dfs(node) {
        if (results.length >= limit) return;
        if (node.isEnd) {
          results.push(chars.join(''));
          if (results.length >= limit) return;
        }

        const keys = Array.from(node.children.keys()).sort();
        for (const ch of keys) {
          chars.push(ch);
          dfs(node.children.get(ch));
          chars.pop();
          if (results.length >= limit) return;
        }
      }

      dfs(startNode);
      return results;
    }

---

### Раздел 3. Прикладные задачи на Trie

#### 3.1. Разбиение строки на слова из словаря (`wordBreak` с Trie + DP)
- Идея: кладём все слова из `wordDict` в Trie. `dp[i]` означает, можно ли корректно разбить префикс `s[0..i-1]`. Стартуя с позиции `i` (где `dp[i] === true`), идём по символам `s[j]` в Trie: как только встречаем `node.isEnd === true`, помечаем `dp[j + 1] = true`.
- Сложность: время `O(n^2 + W * L)` (где `n` — длина `s`, `W` — число слов, `L` — средняя длина слова; на практике часто быстрее из-за обрыва по отсутствующему символу в Trie), память `O(n + W * L)`.

    function wordBreakTrie(s, wordDict) {
      const trie = new Trie();
      for (const word of wordDict) {
        if (word.length > 0) trie.insert(word);
      }

      const n = s.length;
      const dp = new Array(n + 1).fill(false);
      dp[0] = true;

      for (let i = 0; i < n; i++) {
        if (!dp[i]) continue;
        let cur = trie.root;
        for (let j = i; j < n; j++) {
          const ch = s[j];
          if (!cur.children.has(ch)) break;
          cur = cur.children.get(ch);
          if (cur.isEnd) {
            dp[j + 1] = true;
          }
        }
      }

      return dp[n];
    }

#### 3.2. Поиск слов из словаря в 2D-сетке букв
- Идея: строим Trie по `words` (в конечном узле храним строку `word`, чтобы сразу добавить в ответ без повторной склейки и очищать `node.word = null` после нахождения, чтобы не дублировать слово). Запускаем DFS по сетке, двигаясь только в те соседние клетки, чей символ есть в `curNode.children`, и временно помечаем клетку `#` на время текущего пути.
- Сложность: время `O(R * C * 4^L)` в худшем случае, но на практике сильно подрезается Trie; память `O(totalCharsInWords + R * C)`.

    function findWordsInBoard(board, words) {
      const rows = board.length;
      const cols = rows > 0 ? board[0].length : 0;
      if (rows === 0 || cols === 0 || words.length === 0) return [];

      class BoardTrieNode {
        constructor() {
          this.children = new Map();
          this.word = null;
        }
      }

      const root = new BoardTrieNode();
      for (const w of words) {
        let cur = root;
        for (const ch of w) {
          if (!cur.children.has(ch)) cur.children.set(ch, new BoardTrieNode());
          cur = cur.children.get(ch);
        }
        cur.word = w;
      }

      const found = [];
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];

      function dfs(r, c, node) {
        const ch = board[r][c];
        const nextNode = node.children.get(ch);
        if (!nextNode) return;

        if (nextNode.word !== null) {
          found.push(nextNode.word);
          nextNode.word = null;
        }

        board[r][c] = '#';
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] !== '#') {
            dfs(nr, nc, nextNode);
          }
        }
        board[r][c] = ch;

        if (nextNode.children.size === 0 && nextNode.word === null) {
          node.children.delete(ch);
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (root.children.has(board[r][c])) {
            dfs(r, c, root);
          }
        }
      }

      return found;
    }
