/**
 * Создаёт трекер снимков состояния для пошаговой отладки алгоритмов.
 * @param {boolean} [enabled=true] Включает или отключает запись и вывод кадров.
 * @returns {{ snap: Function, print: Function, frames: Array<object> }} Объект управления трассировкой.
 */
function createTracer(enabled = true) {
  const frames = [];

  /**
 * Записывает снимок текущего состояния в журнал трассировки.
 * @param {string} label Короткая метка шага или точки выполнения.
 * @param {unknown} state Снимок данных или состояния на этом шаге.
 * @returns {void}
 */
  function snap(label, state) {
    if (!enabled) return;
    frames.push({
      step: frames.length + 1,
      label,
      state: structuredClone(state)
    });
  }

  /**
 * Печатает накопленные кадры трассировки в консоль.
 * @param {number} [limit=30] Максимальное число кадров для вывода (остальные будут усечены).
 * @returns {void}
 */
  function print(limit = 30) {
    if (!enabled || frames.length === 0) return;
    console.log(`\n--- Trace (${frames.length} frames) ---`);
    for (const f of frames.slice(0, limit)) {
      console.log(`#${f.step} [${f.label}] ${JSON.stringify(f.state)}`);
    }
    if (frames.length > limit) {
      console.log(`... (${frames.length - limit} more frames omitted)`);
    }
  }

  return { snap, print, frames };
}

module.exports = { createTracer };
