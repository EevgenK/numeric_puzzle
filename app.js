const refs = {
  solveBtn: document.getElementById("solve"),
  inputArea: document.getElementById("input"),
  overlapInput: document.getElementById("overlap"),
  outputArea: document.getElementById("output"),
};

refs.solveBtn.addEventListener("click", () => {
  const startTime = performance.now();
  const fragments = refs.inputArea.value.split(/[\s,]+/).filter(Boolean);
  const overlap = Number(refs.overlapInput.value);
  const { chain, result } = solvePuzzle(fragments, overlap);
  const endTime = performance.now();
  if (result === "error") {
    refs.outputArea.textContent =
      "Помилка: всі фрагменти повинні бути числами.";
    return;
  }
  if (result.length === 0) {
    refs.outputArea.textContent =
      "Не вдалося скласти пазл з наданих фрагментів.";
    return;
  }
  refs.outputArea.textContent = `Ланцюг:\n${chain.join(" -> ")}\n\nПазл:\n${result} \n\nФрагментів опрацьовано: ${fragments.length},\nДовжина пазлу: ${result.length} \nДовжина ланцюга: ${chain.length}, \nЧас виконання: ${(endTime - startTime).toFixed(1)} ms`;
  refs.inputArea.value = "";
});

/**
 * Основна функція для складання пазлу
 * @param {string[]} fragments - масив фрагментів чисел
 * @param {number} overlap - кількість цифр для збігу
 * @returns {object} - { chain: масив фрагментів у порядку ланцюга string[], result: готовий пазл string }
 */

function solvePuzzle(fragments, overlap) {
  // Перевірка, чи всі фрагменти є числами
  if (!fragments.every((f) => /^\d+$/.test(f))) {
    return { chain: [], result: "error" };
  }

  // --- 1. Підготовка вузлів (фрагмент + префікс + суфікс)

  const nodes = fragments.map((value, index) => ({
    value,
    prefix: value.slice(0, overlap),
    suffix: value.slice(-overlap),
    index,
  }));

  // --- 2. Індекс префіксів для швидкого пошуку переходів
  // prefix -> [nodeIndex, nodeIndex, ...]

  const prefixMap = new Map();

  for (const node of nodes) {
    if (!prefixMap.has(node.prefix)) {
      prefixMap.set(node.prefix, []);
    }
    prefixMap.get(node.prefix).push(node.index);
  }

  // --- 3. Побудова графа суміжності
  // graph[i] = список індексів фрагментів, які можуть йти після фрагмента i

  const graph = nodes.map((node) => {
    const possibleNext = prefixMap.get(node.suffix) || [];
    return possibleNext.filter((i) => i !== node.index);
  });

  // --- 4. Пошук найдовшого ланцюга
  // Запускаємо кілька ітерацій для кращого результату

  let bestChain = [];
  const numAttempts = Math.min(20, nodes.length); // обмежуємо кількість спроб для великих N

  for (let attempt = 0; attempt < numAttempts; attempt++) {
    for (let start = 0; start < nodes.length; start++) {
      const used = new Set();
      let chain = [];
      let current = start;

      while (!used.has(current)) {
        used.add(current);
        chain.push(current);

        // Знаходимо доступні наступні вузли
        const availableNext = graph[current].filter((n) => !used.has(n));
        if (availableNext.length === 0) break;

        // Вибираємо вузол з найбільшою кількістю вихідних ребер
        let bestNext = availableNext[0];
        let maxDegree = graph[bestNext].length;
        for (const n of availableNext) {
          if (graph[n].length > maxDegree) {
            maxDegree = graph[n].length;
            bestNext = n;
          }
        }

        current = bestNext;
      }

      if (chain.length > bestChain.length) {
        bestChain = chain;
      }
    }
  }
  // --- 5. Склеювання фінального пазлу

  let result = nodes[bestChain[0]].value;
  for (let i = 1; i < bestChain.length; i++) {
    result += nodes[bestChain[i]].value.slice(overlap);
  }

  return {
    chain: bestChain.map((i) => nodes[i].value),
    result,
  };
}
