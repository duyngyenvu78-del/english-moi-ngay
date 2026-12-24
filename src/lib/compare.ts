const clean = (w: string) => w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']+/g, "");

/** Marks which words of the target appear, in order, in what was heard (longest common subsequence). */
export function matchWords(target: string, heard: string) {
  const words = target.split(/\s+/);
  const a = words.map(clean);
  const b = heard.split(/\s+/).map(clean).filter(Boolean);
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const ok = new Array<boolean>(a.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      ok[i] = true;
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return { words: words.map((word, i) => ({ word, ok: ok[i] })), percent: Math.round((100 * ok.filter(Boolean).length) / a.length) };
}
