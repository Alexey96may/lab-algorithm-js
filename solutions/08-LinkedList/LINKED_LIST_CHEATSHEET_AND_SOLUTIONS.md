# Односвязный список — Шпаргалка, Big O и решения (JavaScript)

## Ключевые приёмы и нюансы в JS

1. **Dummy-узел (sentinel node):**
   - Ставится перед head: const dummy = new ListNode(0, head).
   - Убирает ветвления «а что если удаляется или меняется первый элемент списка?» и упрощает работу с пустым списком. В конце возвращаем dummy.next.
2. **Частичные развороты:**
   - Классический разворот на отрезке держит указатель prevBefore (узел перед разворачиваемым участком) и subHead (первый узел участка, который после разворота станет его хвостом).
   - На каждом шаге вырезаем curr.next, перебрасываем его в начало разворачиваемого блока и привязываем tail к остатку списка.
3. **Эффективный узел и указатели:**
   - **fast / slow:** slow двигается на 1 шаг, fast — на 2 шага (или стартует на n шагов впереди для задачи «N-й с конца»). Когда fast доходит до конца, slow стоит в нужном опорном узле.
   - В JavaScript объекты-узлы передаются по ссылке: мутация node.next меняет структуру списка на месте без копирования узлов.

## Сложность (Big O)
- **Обход / разворот / поиск N-го с конца / середина:** время O(n), память O(1) (не считая построения нового списка из массива в тестах).

---

## Решения

### Раздел 1. Базовая модель узла и операции на JS

#### 1.1. ListNode и преобразование массив ↔ список
- Идея: каждый узел хранит val и ссылку next на следующий ListNode или null. arrayToList идёт с конца массива, привязывая каждый новый узел к уже построенному хвосту.
- Сложность: время O(n), память O(n) при создании списка.

    class ListNode {
      constructor(val, next = null) {
        this.val = val;
        this.next = next;
      }
    }

    function arrayToList(arr) {
      let head = null;
      for (let i = arr.length - 1; i >= 0; i--) {
        head = new ListNode(arr[i], head);
      }
      return head;
    }

    function listToArray(head) {
      const out = [];
      let cur = head;
      while (cur !== null) {
        out.push(cur.val);
        cur = cur.next;
      }
      return out;
    }

#### 1.2. Разворот всего списка за один проход
- Идея: ведём prev = null и cur = head. На каждом шаге сохраняем nextNode = cur.next, разворачиваем cur.next = prev, сдвигаем prev = cur и cur = nextNode.
- Сложность: время O(n), память O(1).

    function reverseList(head) {
      let prev = null;
      let cur = head;

      while (cur !== null) {
        const nextNode = cur.next;
        cur.next = prev;
        prev = cur;
        cur = nextNode;
      }

      return prev;
    }

---

### Раздел 2. Техника частичных разворотов

#### 2.1. Разворот подсписка с left по right (1-based)
- Идея: через dummy находим узел prevLeft перед позицией left. Затем (right - left) раз переносим узел after = cur.next прямо за prevLeft, обновляя связи.
- Сложность: время O(n), память O(1).

    function reverseBetween(head, left, right) {
      if (!head || left === right) return head;

      const dummy = new ListNode(0, head);
      let prevLeft = dummy;

      for (let i = 1; i < left; i++) {
        prevLeft = prevLeft.next;
      }

      const subTail = prevLeft.next;
      let cur = subTail.next;

      for (let i = 0; i < right - left; i++) {
        subTail.next = cur.next;
        cur.next = prevLeft.next;
        prevLeft.next = cur;
        cur = subTail.next;
      }

      return dummy.next;
    }

#### 2.2. Разворот списка группами по k узлов
- Идея: через dummy и указатель groupPrev проверяем, есть ли ещё k узлов вперёд. Если есть, разворачиваем блок из k узлов, связываем groupPrev.next с новым началом блока, а старое начало блока (теперь хвост) — с остатком списка.
- Сложность: время O(n), память O(1).

    function reverseKGroup(head, k) {
      if (!head || k <= 1) return head;

      const dummy = new ListNode(0, head);
      let groupPrev = dummy;

      while (true) {
        let kth = groupPrev;
        for (let i = 0; i < k && kth !== null; i++) {
          kth = kth.next;
        }
        if (kth === null) break;

        const groupNext = kth.next;
        let prev = groupNext;
        let cur = groupPrev.next;

        while (cur !== groupNext) {
          const nextNode = cur.next;
          cur.next = prev;
          prev = cur;
          cur = nextNode;
        }

        const newGroupTail = groupPrev.next;
        groupPrev.next = prev;
        groupPrev = newGroupTail;
      }

      return dummy.next;
    }

#### 2.3. Перестановка узлов попарно
- Идея: используем dummy и указатель prev. Пока существуют два следующих узла first = prev.next и second = first.next, меняем их местами и двигаем prev на first.
- Сложность: время O(n), память O(1).

    function swapPairs(head) {
      const dummy = new ListNode(0, head);
      let prev = dummy;

      while (prev.next !== null && prev.next.next !== null) {
        const first = prev.next;
        const second = first.next;

        first.next = second.next;
        second.next = first;
        prev.next = second;

        prev = first;
      }

      return dummy.next;
    }

---

### Раздел 3. Эффективный узел

#### 3.1. Удаление всех узлов со значением val через dummy
- Идея: ставим dummy перед head, идём указателем cur; если cur.next.val === val, перепрыгиваем через него (cur.next = cur.next.next), иначе двигаем cur = cur.next.
- Сложность: время O(n), память O(1).

    function removeElements(head, val) {
      const dummy = new ListNode(0, head);
      let cur = dummy;

      while (cur.next !== null) {
        if (cur.next.val === val) {
          cur.next = cur.next.next;
        } else {
          cur = cur.next;
        }
      }

      return dummy.next;
    }

#### 3.2. Удаление N-го узла с конца за один проход
- Идея: ставим dummy перед head, двигаем fast на n + 1 шагов вперёд, затем двигаем fast и slow вместе до fast === null. Тогда slow стоит строго перед удаляемым узлом — делаем slow.next = slow.next.next.
- Сложность: время O(n), память O(1).

    function removeNthFromEnd(head, n) {
      const dummy = new ListNode(0, head);
      let fast = dummy;
      let slow = dummy;

      for (let i = 0; i <= n; i++) {
        if (fast === null) return head;
        fast = fast.next;
      }

      while (fast !== null) {
        fast = fast.next;
        slow = slow.next;
      }

      if (slow.next !== null) {
        slow.next = slow.next.next;
      }
      return dummy.next;
    }

#### 3.3. Поиск середины и разбиение списка пополам
- Идея: slow идёт по 1 узлу, fast — по 2 узла. Когда fast.next и fast.next.next доходят до конца, slow стоит на конце первой половины (или в середине), что позволяет отрезать secondHalf = slow.next и обнулить slow.next = null.
- Сложность: время O(n), память O(1).

    function splitInHalf(head) {
      if (!head) return [null, null];
      if (!head.next) return [head, null];

      let slow = head;
      let fast = head;

      while (fast.next !== null && fast.next.next !== null) {
        slow = slow.next;
        fast = fast.next.next;
      }

      const secondHalf = slow.next;
      slow.next = null;
      return [head, secondHalf];
    }
