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

  refs.outputArea.textContent = `Ланцюг:\n${chain.join(" -> ")}\n\nПазл:\n${result} \n\nФрагментів: ${fragments.length}, \nДовжина ланцюга: ${chain.length}, \nЧас виконання: ${(endTime - startTime).toFixed(1)} ms`;
});
/*
608017, 248460, 962282, 994725, 177092
*/
/**
 * Основна функція для складання пазлу
 * @param {string[]} fragments - масив фрагментів чисел
 * @param {number} overlap - кількість цифр для збігу
 * @returns {object} - { chain: масив фрагментів у порядку ланцюга, result: готовий пазл }
 */
function solvePuzzle(fragments, overlap) {
  const n = fragments.length;
  const nodes = fragments.map((value, i) => ({
    value,
    prefix: value.slice(0, overlap),
    suffix: value.slice(-overlap),
    i,
  }));

  // Створення Map префіксів для швидкого пошуку

  const prefixMap = new Map();
  for (const node of nodes) {
    if (!prefixMap.has(node.prefix)) {
      prefixMap.set(node.prefix, []);
    }
    prefixMap.get(node.prefix).push(node.i);
  }

  // Побудова граф: ребро від фрагмента i до j, якщо suffix i = prefix j

  const graph = nodes.map((node) => {
    const nextIndices = prefixMap.get(node.suffix) || [];
    return nextIndices.filter((j) => j !== node.i);
  });

  // DFS з мемоізацією для пошуку найдовшого шляху

  const memo = new Map();
  function dfs(start) {
    if (memo.has(start)) return memo.get(start);

    let best = [start];

    for (const next of graph[start]) {
      const candidate = dfs(next);
      if (candidate.length + 1 > best.length) {
        best = [start, ...candidate];
      }
    }
    memo.set(start, best);
    return best;
  }

  // Знаходження найдовшого ланцюга

  let longestChainIndices = [];
  for (let i = 0; i < n; i++) {
    const path = dfs(i);
    if (path.length > longestChainIndices.length) {
      longestChainIndices = path;
    }
  }

  // Об'єднання пазлу по довжині overlap

  let result = nodes[longestChainIndices[0]].value;
  for (let i = 1; i < longestChainIndices.length; i++) {
    result += nodes[longestChainIndices[i]].value.slice(overlap);
  }

  return {
    chain: longestChainIndices.map((i) => nodes[i].value),
    result,
  };
}
