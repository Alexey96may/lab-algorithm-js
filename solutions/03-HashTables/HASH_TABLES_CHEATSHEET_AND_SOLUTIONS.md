# Хэш-таблицы (Hash Tables) — Шпаргалка, Big O и решения (JavaScript)

## Основные правила работы с хэш-таблицами в JS

1. **Map vs обычный объект {}:**
   - Используй Map, когда ключи — не только строки, часто добавляются/удаляются элементы, важен размер (.size) или нужно избежать конфликтов с полями прототипа (constructor, hasOwnProperty, toString).
   - Обычный объект {} удобен как простой словарь строковых ключей/JSON-данных, но для динамических словарей без прототипа надёжнее Map или Object.create(null).
2. **Выбор ключа:**
   - Ключ должен быть **каноническим** (единый формат для эквивалентных сущностей: отсортированные буквы для анаграмм, приведённая строка для нормализации, надёжный разделитель для составного ключа).
3. **Техника подсчёта:**
   - Сначала один проход собирает частоты (Map или объект), второй проход (или сортировка/вёдра) использует частоты для ответа.
4. **KV ↔ VK:**
   - Переход от прямого отображения key -> value к обратному value -> keys (или проверка взаимно-однозначного соответствия туда и обратно) требует следить за коллизиями значений (несколько ключей могут вести в одно value).

## Сложность (Big O)
- **Среднее время доступа / вставки / удаления:** O(1) (для собственной таблицы при равномерном хэше и низком load factor).
- **Худшее время (много коллизий / rehash):** O(n).
- **Память:** O(n) для хранения пар и счётчиков.

---

## Решения

### Раздел 1. Построение хэш-таблицы и работа с ней на JS

#### 1.1. Собственная хэш-таблица с цепочками коллизий
- Идея: храним ключи в Map внутри функции-хэширования для получения стабильного индекса бакета, а в каждом бакете держим массив пар [key, value].
- Сложность: среднее время O(1) на set/get/has/delete, память O(n + buckets).

    class CustomHashMap {
      constructor(initialCapacity = 16) {
        this.buckets = Array.from({ length: initialCapacity }, () => []);
        this.keyIds = new Map();
        this.nextId = 1;
        this.size = 0;
      }

      _getKeyToken(key) {
        if (typeof key === 'string') return `s:${key}`;
        if (typeof key === 'number') {
          return Object.is(key, -0) ? 'n:0' : `n:${String(key)}`;
        }
        if (typeof key === 'boolean') return `b:${String(key)}`;
        if (key === null) return 'null';
        if (key === undefined) return 'undef';
        if (!this.keyIds.has(key)) {
          this.keyIds.set(key, this.nextId++);
        }
        return `ref:${this.keyIds.get(key)}`;
      }

      _hash(key) {
        const token = this._getKeyToken(key);
        let h = 2166136261;
        for (let i = 0; i < token.length; i++) {
          h ^= token.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return (h >>> 0) % this.buckets.length;
      }

      _findEntryIndex(bucket, key) {
        for (let i = 0; i < bucket.length; i++) {
          if (Object.is(bucket[i][0], key)) return i;
        }
        return -1;
      }

      set(key, value) {
        const idx = this._hash(key);
        const bucket = this.buckets[idx];
        const existingIdx = this._findEntryIndex(bucket, key);
        if (existingIdx !== -1) {
          bucket[existingIdx][1] = value;
        } else {
          bucket.push([key, value]);
          this.size++;
        }
        return this;
      }

      get(key) {
        const idx = this._hash(key);
        const bucket = this.buckets[idx];
        const existingIdx = this._findEntryIndex(bucket, key);
        return existingIdx !== -1 ? bucket[existingIdx][1] : undefined;
      }

      has(key) {
        const idx = this._hash(key);
        return this._findEntryIndex(this.buckets[idx], key) !== -1;
      }

      delete(key) {
        const idx = this._hash(key);
        const bucket = this.buckets[idx];
        const existingIdx = this._findEntryIndex(bucket, key);
        if (existingIdx === -1) return false;
        bucket.splice(existingIdx, 1);
        this.size--;
        return true;
      }
    }

#### 1.2. Динамическое расширение (rehash) при росте load factor
- Идея: после вставки нового элемента проверяем size / this.buckets.length > maxLoadFactor; при превышении создаём массив бакетов вдвое больше и заново раскладываем все существующие пары по новому _hash(key).
- Сложность: амортизированное время set O(1), rehash стоит O(n), память O(n).

    class ResizingHashMap extends CustomHashMap {
      constructor(initialCapacity = 16, maxLoadFactor = 0.75) {
        super(initialCapacity);
        this.maxLoadFactor = maxLoadFactor;
      }

      set(key, value) {
        const idx = this._hash(key);
        const bucket = this.buckets[idx];
        const existingIdx = this._findEntryIndex(bucket, key);

        if (existingIdx !== -1) {
          bucket[existingIdx][1] = value;
          return this;
        }

        bucket.push([key, value]);
        this.size++;

        if (this.size / this.buckets.length > this.maxLoadFactor) {
          this._rehash(this.buckets.length * 2);
        }
        return this;
      }

      _rehash(newCapacity) {
        const oldBuckets = this.buckets;
        this.buckets = Array.from({ length: newCapacity }, () => []);
        this.size = 0;

        for (const bucket of oldBuckets) {
          for (const [k, v] of bucket) {
            this.set(k, v);
          }
        }
      }
    }

#### 1.3. Сравнение Map, обычного объекта {} и собственной хэш-таблицы
- Идея: показываем на практике, что Map не конфликтует с toString/constructor, принимает объекты как ключи без приведения к '[object Object]' и хранит актуальный size.
- Сложность: время O(1) на базовые операции в среднем, память O(n).

    function compareHashStructures() {
      const objKey = { id: 1 };
      const plainObj = {};
      plainObj['toString'] = 'custom-value';
      plainObj[objKey] = 'stringified-key';

      const map = new Map();
      map.set('toString', 'custom-value');
      map.set(objKey, 'object-key-value');
      map.set(NaN, 'nan-supported');

      const custom = new ResizingHashMap(4);
      custom.set('toString', 'custom-value');
      custom.set(objKey, 'object-key-value');

      return {
        plainKeysCount: Object.keys(plainObj).length,
        mapSize: map.size,
        mapObjectLookup: map.get(objKey),
        mapNanLookup: map.get(NaN),
        customSize: custom.size,
        customObjectLookup: custom.get(objKey),
      };
    }

---

### Раздел 2. Выбор ключа

#### 2.1. Группировка анаграмм
- Идея: для каждого слова строим ключ — отсортированные символы word.split('').sort().join('') — и складываем слова в Map по этому ключу.
- Сложность: время O(N * K log K), где N — число слов, K — средняя длина слова; память O(N * K).

    function groupAnagrams(words) {
      const groups = new Map();
      for (const word of words) {
        const key = word.split('').sort().join('');
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(word);
      }
      return Array.from(groups.values());
    }

#### 2.2. Поиск дубликатов с учётом нормализации
- Идея: приводим строку к нижнему регистру, убираем пробелы по краям; для gmail/googlemail убираем точки в локальной части и всё после '+' до '@'. Считаем вхождения в Map и возвращаем ключи с count > 1.
- Сложность: время O(n * m), память O(n * m).

    function normalizeEmail(raw) {
      const clean = raw.trim().toLowerCase();
      const atIdx = clean.indexOf('@');
      if (atIdx === -1) return clean;
      let local = clean.slice(0, atIdx);
      const domain = clean.slice(atIdx + 1);
      if (domain === 'gmail.com' || domain === 'googlemail.com') {
        const plusIdx = local.indexOf('+');
        if (plusIdx !== -1) local = local.slice(0, plusIdx);
        local = local.replace(/\./g, '');
      }
      return `${local}@${domain}`;
    }

    function findDuplicateNormalizedEmails(emails) {
      const counts = new Map();
      for (const email of emails) {
        const norm = normalizeEmail(email);
        counts.set(norm, (counts.get(norm) || 0) + 1);
      }
      const dupes = [];
      for (const [key, count] of counts.entries()) {
        if (count > 1) dupes.push(key);
      }
      return dupes;
    }

#### 2.3. Группировка по составному ключу
- Идея: формируем однозначный составной ключ через JSON.stringify([item.region, item.category]), чтобы избежать коллизий при конкатенации строк.
- Сложность: время O(n), память O(n).

    function sumByRegionAndCategory(records) {
      const totals = new Map();
      for (const item of records) {
        const key = JSON.stringify([item.region, item.category]);
        const current = totals.get(key) || {
          region: item.region,
          category: item.category,
          total: 0,
        };
        current.total += item.amount;
        totals.set(key, current);
      }
      return Array.from(totals.values());
    }

---

### Раздел 3. Техника подсчёта

#### 3.1. Первый неповторяющийся символ в строке
- Идея: первый проход считает частоту каждого символа в Map, второй проход ищет первый индекс i с freq.get(s[i]) === 1.
- Сложность: время O(n), память O(min(n, алфавит)).

    function firstUniqueCharIndex(s) {
      const freq = new Map();
      for (let i = 0; i < s.length; i++) {
        freq.set(s[i], (freq.get(s[i]) || 0) + 1);
      }
      for (let i = 0; i < s.length; i++) {
        if (freq.get(s[i]) === 1) return i;
      }
      return -1;
    }

#### 3.2. Проверка анаграмм через счётчик частот
- Идея: проверяем равенство длин, набираем частоты символов s в Map, затем вычитаем символы t; если счётчик уходит ниже 0 или ключ отсутствует — возвращаем false.
- Сложность: время O(n), память O(min(n, алфавит)).

    function isAnagramByFreq(s, t) {
      if (s.length !== t.length) return false;
      const freq = new Map();
      for (const ch of s) {
        freq.set(ch, (freq.get(ch) || 0) + 1);
      }
      for (const ch of t) {
        const next = (freq.get(ch) || 0) - 1;
        if (next < 0) return false;
        freq.set(ch, next);
      }
      return true;
    }

#### 3.3. Топ-K самых частых элементов
- Идея: считаем частоты в Map, затем раскладываем элементы по корзинам (buckets[freq]), где индекс корзины равен частоте, и собираем элементы с конца массива корзин.
- Сложность: время O(n), память O(n).

    function topKFrequent(nums, k) {
      if (k <= 0 || nums.length === 0) return [];
      const freq = new Map();
      for (const n of nums) {
        freq.set(n, (freq.get(n) || 0) + 1);
      }

      const buckets = Array.from({ length: nums.length + 1 }, () => []);
      for (const [num, count] of freq.entries()) {
        buckets[count].push(num);
      }

      const result = [];
      for (let count = buckets.length - 1; count >= 1 && result.length < k; count--) {
        for (const num of buckets[count]) {
          result.push(num);
          if (result.length === k) break;
        }
      }
      return result;
    }

---

### Раздел 4. KV ↔ VK

#### 4.1. Инверсия словаря (ключ ↔ значение)
- Идея: перебираем пары [k, v] исходного Map или объекта и по ключу v накапливаем массив исходных ключей k.
- Сложность: время O(n), память O(n).

    function invertMapToArray(sourceMap) {
      const inverted = new Map();
      for (const [k, v] of sourceMap.entries()) {
        if (!inverted.has(v)) inverted.set(v, []);
        inverted.get(v).push(k);
      }
      return inverted;
    }

#### 4.2. Изоморфные строки (двусторонняя проверка KV и VK)
- Идея: поддерживаем два Map: sToT (прямое отображение) и tToS (обратное отображение). На каждом шаге проверяем, что оба направления согласованы.
- Сложность: время O(n), память O(min(n, алфавит)).

    function areIsomorphic(s, t) {
      if (s.length !== t.length) return false;
      const sToT = new Map();
      const tToS = new Map();

      for (let i = 0; i < s.length; i++) {
        const cs = s[i];
        const ct = t[i];

        if (sToT.has(cs) && sToT.get(cs) !== ct) return false;
        if (tToS.has(ct) && tToS.get(ct) !== cs) return false;

        sToT.set(cs, ct);
        tToS.set(ct, cs);
      }
      return true;
    }

#### 4.3. Обратный индекс слов по документам (Inverted Index)
- Идея: по каждому документу docId разбиваем текст на слова в нижнем регистре, приводим к уникальным словам через Set и добавляем docId в массив слов по ключу «слово -> docId[]».
- Сложность: время O(totalTokens), память O(uniqueWords * docs).

    function buildInvertedIndex(docs) {
      const index = new Map();
      for (let docId = 0; docId < docs.length; docId++) {
        const tokens = docs[docId]
          .toLowerCase()
          .match(/[a-zа-яё0-9_]+/gi) || [];
        const uniqueInDoc = new Set(tokens.map((w) => w.toLowerCase()));

        for (const word of uniqueInDoc) {
          if (!index.has(word)) index.set(word, []);
          index.get(word).push(docId);
        }
      }
      return index;
    }
