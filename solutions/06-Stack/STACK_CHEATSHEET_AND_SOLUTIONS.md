# Стек (Stack) и очереди на JS — Шпаргалка, Big O и решения

## Ключевые концепции и нюансы в JavaScript

1. **LIFO vs FIFO и нюансы Array в JS:**
   - Стек (LIFO): push / pop в конец массива работают за амортизированное O(1).
   - Очередь (FIFO): shift() на обычном массиве сдвигает все элементы влево — это O(n) на операцию! Для настоящей O(1) используют два стека, два указателя (head/tail с очисткой при пустой очереди) или кольцевой буфер.
2. **Стек через очереди и очередь через стеки:**
   - Стек из двух очередей: либо при push перекладываем элементы, чтобы новый элемент оказался первым на выход (push O(n), pop/top O(1)), либо при pop перегоняем элементы в другую очередь, оставляя последний (push O(1), pop O(n)).
   - Очередь из двух стеков: inStack принимает новые элементы, outStack отдаёт старые. Перекладываем из inStack в outStack **только когда outStack пуст** — тогда каждый элемент перекладывается максимум один раз (амортизированное O(1)).
3. **Стык промежуточных результатов:**
   - Стек хранит незавершённый контекст (открытые скобки, операнды, множитель и строку до '['), чтобы вернуться к нему при закрытии блока или применении оператора.
4. **Монотонный стек:**
   - Хранит индексы элементов так, чтобы значения в стеке шли монотонно (например, по убыванию для поиска следующего большего). При нарушении монотонности выталкиваем элементы — для каждого вытолкнутого текущий элемент является «первым нарушителем» справа.
5. **Псевдостек:**
   - Когда от стека нужна только глубина, баланс или запись «на месте» по индексу top, отдельный массив-стек не нужен — хватает числа-счётчика или индекса записи.

## Сложность (Big O)
- **Стек (push/pop/peek):** время O(1) амортизированно, память O(n).
- **Очередь из двух стеков (enqueue/dequeue/peek):** время O(1) амортизированно, память O(n).
- **Стык промежуточных результатов:** время O(n), память O(n).
- **Монотонный стек:** время O(n) (каждый индекс кладётся в стек и снимается не более одного раза), память O(n).
- **Псевдостек:** время O(n), память O(1) (или O(n) если строим новую строку/массив результата).

---

## Решения

### Раздел 1. Построение стека и очереди на JS

#### 1.1. Стек через две очереди
- Идея: делаем дорогой push O(n) — кладём x в q2, переливаем все элементы из q1 в q2, затем меняем ссылки q1 и q2 местами. Тогда верх стека всегда в начале q1, а pop и top работают за O(1).
- Сложность: push O(n), pop/top/isEmpty O(1), память O(n).

    class SimpleQueue {
      constructor() {
        this.items = [];
        this.head = 0;
      }
      enqueue(val) {
        this.items.push(val);
      }
      dequeue() {
        if (this.isEmpty()) return undefined;
        const val = this.items[this.head++];
        if (this.head * 2 >= this.items.length) {
          this.items = this.items.slice(this.head);
          this.head = 0;
        }
        return val;
      }
      front() {
        return this.isEmpty() ? undefined : this.items[this.head];
      }
      isEmpty() {
        return this.head >= this.items.length;
      }
      size() {
        return this.items.length - this.head;
      }
    }

    class StackUsingQueues {
      constructor() {
        this.q1 = new SimpleQueue();
        this.q2 = new SimpleQueue();
      }

      push(x) {
        this.q2.enqueue(x);
        while (!this.q1.isEmpty()) {
          this.q2.enqueue(this.q1.dequeue());
        }
        const tmp = this.q1;
        this.q1 = this.q2;
        this.q2 = tmp;
      }

      pop() {
        return this.q1.dequeue();
      }

      top() {
        return this.q1.front();
      }

      isEmpty() {
        return this.q1.isEmpty();
      }
    }

#### 1.2. Очередь через два стека
- Идея: enqueue пушит в inStack. При dequeue/peek если outStack пуст, пересыпаем туда всё из inStack через pop(); затем берём вершину outStack.
- Сложность: enqueue O(1), dequeue/peek амортизированно O(1), память O(n).

    class QueueUsingTwoStacks {
      constructor() {
        this.inStack = [];
        this.outStack = [];
      }

      enqueue(x) {
        this.inStack.push(x);
      }

      _shiftIfNeeded() {
        if (this.outStack.length === 0) {
          while (this.inStack.length > 0) {
            this.outStack.push(this.inStack.pop());
          }
        }
      }

      dequeue() {
        this._shiftIfNeeded();
        return this.outStack.pop();
      }

      peek() {
        this._shiftIfNeeded();
        return this.outStack.length > 0
          ? this.outStack[this.outStack.length - 1]
          : undefined;
      }

      isEmpty() {
        return this.inStack.length === 0 && this.outStack.length === 0;
      }
    }

#### 1.3. Очередь на JS с индексом head и компактацией
- Идея: храним массив и индекс head начала очереди. При опустошении сбрасываем массив и head = 0, а при большом протухшем начале (head * 2 >= items.length) урезаем массив, сохраняя амортизированное O(1).
- Сложность: enqueue O(1), dequeue/peek/isEmpty амортизированно O(1), память O(n).

    class FastQueue {
      constructor() {
        this.buf = [];
        this.head = 0;
      }

      enqueue(val) {
        this.buf.push(val);
      }

      dequeue() {
        if (this.isEmpty()) return undefined;
        const val = this.buf[this.head++];
        if (this.head >= this.buf.length) {
          this.buf = [];
          this.head = 0;
        } else if (this.head * 2 >= this.buf.length) {
          this.buf = this.buf.slice(this.head);
          this.head = 0;
        }
        return val;
      }

      peek() {
        return this.isEmpty() ? undefined : this.buf[this.head];
      }

      get size() {
        return this.buf.length - this.head;
      }

      isEmpty() {
        return this.head >= this.buf.length;
      }
    }

#### 1.4. Стек с getMin() за O(1)
- Идея: ведём основной стек и вспомогательный minStack. При push кладем в minStack минимум между x и текущим минимумом (если minStack пуст, то сам x). При pop снимаем с обоих стеков.
- Сложность: время O(1) на все операции, память O(n).

    class MinStack {
      constructor() {
        this.stack = [];
        this.minStack = [];
      }

      push(x) {
        this.stack.push(x);
        if (this.minStack.length === 0) {
          this.minStack.push(x);
        } else {
          const curMin = this.minStack[this.minStack.length - 1];
          this.minStack.push(x < curMin ? x : curMin);
        }
      }

      pop() {
        if (this.stack.length === 0) return undefined;
        this.minStack.pop();
        return this.stack.pop();
      }

      top() {
        return this.stack.length === 0
          ? undefined
          : this.stack[this.stack.length - 1];
      }

      getMin() {
        return this.minStack.length === 0
          ? undefined
          : this.minStack[this.minStack.length - 1];
      }
    }

---

### Раздел 2. Стык промежуточных результатов

#### 2.1. Валидность скобок разных типов
- Идея: при открывающей скобке кладём в стек ожидаемую закрывающую. При закрывающей проверяем, что стек не пуст и верхний элемент совпадает с текущим символом. В конце стек должен быть пустым.
- Сложность: время O(n), память O(n).

    function isValidBrackets(s) {
      const pairs = {
        '(': ')',
        '{': '}',
        '[': ']',
      };
      const stack = [];

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (Object.prototype.hasOwnProperty.call(pairs, ch)) {
          stack.push(pairs[ch]);
        } else {
          if (stack.length === 0 || stack.pop() !== ch) {
            return false;
          }
        }
      }
      return stack.length === 0;
    }

#### 2.2. Обратная польская запись (RPN)
- Идея: идём по tokens. Число пушим в стек; при встрече оператора снимаем два верхних операнда (сначала b = stack.pop(), потом a = stack.pop()), вычисляем результат и пушим обратно.
- Сложность: время O(n), память O(n).

    function evalRPN(tokens) {
      const stack = [];

      for (const token of tokens) {
        if (token === '+' || token === '-' || token === '*' || token === '/') {
          const b = stack.pop();
          const a = stack.pop();
          let res = 0;
          if (token === '+') res = a + b;
          else if (token === '-') res = a - b;
          else if (token === '*') res = a * b;
          else res = Math.trunc(a / b);
          stack.push(res);
        } else {
          stack.push(Number(token));
        }
      }

      return stack.length ? stack[stack.length - 1] : 0;
    }

#### 2.3. Декодирование строки с повторениями
- Идея: храним текущий множитель curNum и текущую собираемую строку curStr. На '[' сохраняем в стек пару { prevStr: curStr, count: curNum } и сбрасываем curStr = '', curNum = 0. На ']' достаём контекст из стека и делаем prevStr + curStr.repeat(count).
- Сложность: время O(outputLength), память O(n + outputLength).

    function decodeString(s) {
      const stack = [];
      let curNum = 0;
      let curStr = '';

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch >= '0' && ch <= '9') {
          curNum = curNum * 10 + (ch.charCodeAt(0) - 48);
        } else if (ch === '[') {
          stack.push({ prevStr: curStr, count: curNum });
          curStr = '';
          curNum = 0;
        } else if (ch === ']') {
          const frame = stack.pop();
          curStr = frame.prevStr + curStr.repeat(frame.count);
        } else {
          curStr += ch;
        }
      }

      return curStr;
    }

---

### Раздел 3. Монотонный стек

#### 3.1. Следующий больший элемент справа
- Идея: стек хранит индексы элементов, для которых ещё не найден больший справа. Пока стек не пуст и nums[i] > nums[stack[top]], снимаем индекс idx и записываем ans[idx] = nums[i]. Затем пушим i.
- Сложность: время O(n), память O(n).

    function nextGreaterElementsRight(nums) {
      const ans = new Array(nums.length).fill(-1);
      const stack = [];

      for (let i = 0; i < nums.length; i++) {
        while (stack.length > 0 && nums[i] > nums[stack[stack.length - 1]]) {
          const idx = stack.pop();
          ans[idx] = nums[i];
        }
        stack.push(i);
      }

      return ans;
    }

#### 3.2. Дневные температуры
- Идея: монотонно убывающий стек индексов температур. Когда temperatures[i] > temperatures[prevIdx], записываем ans[prevIdx] = i - prevIdx.
- Сложность: время O(n), память O(n).

    function dailyTemperatures(temperatures) {
      const ans = new Array(temperatures.length).fill(0);
      const stack = [];

      for (let i = 0; i < temperatures.length; i++) {
        while (
          stack.length > 0 &&
          temperatures[i] > temperatures[stack[stack.length - 1]]
        ) {
          const prevIdx = stack.pop();
          ans[prevIdx] = i - prevIdx;
        }
        stack.push(i);
      }

      return ans;
    }

#### 3.3. Наибольший прямоугольник в гистограмме
- Идея: монотонно возрастающий стек индексов столбцов. Когда текущий столбец (или фиктивный барьер высоты 0 в конце) ниже вершины стека, снимаем высоту h = heights[topIdx]. Ширина ограничена текущим i справа и новым top слева: width = stack.length === 0 ? i : i - stack[stack.length - 1] - 1.
- Сложность: время O(n), память O(n).

    function largestRectangleArea(heights) {
      const stack = [];
      let maxArea = 0;
      const n = heights.length;

      for (let i = 0; i <= n; i++) {
        const curH = i === n ? 0 : heights[i];
        while (stack.length > 0 && curH < heights[stack[stack.length - 1]]) {
          const h = heights[stack.pop()];
          const leftBound = stack.length === 0 ? -1 : stack[stack.length - 1];
          const width = i - leftBound - 1;
          const area = h * width;
          if (area > maxArea) maxArea = area;
        }
        stack.push(i);
      }

      return maxArea;
    }

---

### Раздел 4. Псевдостек

#### 4.1. Максимальная глубина вложенности скобок через счётчик
- Идея: вместо массива стека ведём счётчик depth: на '(' делаем depth++ и обновляем maxDepth, на ')' делаем depth--.
- Сложность: время O(n), память O(1).

    function maxBracketDepth(s) {
      let depth = 0;
      let maxDepth = 0;

      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') {
          depth++;
          if (depth > maxDepth) maxDepth = depth;
        } else if (s[i] === ')') {
          depth--;
        }
      }
      return maxDepth;
    }

#### 4.2. Проверка валидности '()' через счётчик баланса
- Идея: счётчик balance работает как псевдостек глубины. На '(' увеличиваем, на ')' уменьшаем; если balance < 0 — скобок закрыто больше, чем открыто. В конце balance должен быть 0.
- Сложность: время O(n), память O(1).

    function isValidParenthesesCounter(s) {
      let balance = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') balance++;
        else if (s[i] === ')') {
          balance--;
          if (balance < 0) return false;
        }
      }
      return balance === 0;
    }

#### 4.3. Удаление смежных пар через указатель вершины (псевдостек на месте)
- Идея: работаем с массивом символов chars и индексом top (число элементов в префиксе-стеке). Если top > 0 и chars[top - 1] === chars[i], «снимаем» пару (top--); иначе кладём chars[top++] = chars[i]. В конце берём chars.slice(0, top).join('').
- Сложность: время O(n), память O(n) для массива символов/строки результата.

    function removeAdjacentDuplicatesPseudoStack(s) {
      const chars = Array.from(s);
      let top = 0;

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (top > 0 && chars[top - 1] === ch) {
          top--;
        } else {
          chars[top++] = ch;
        }
      }

      return chars.slice(0, top).join('');
    }
