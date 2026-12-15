// Nilai sumber dan skenario dipisah agar seluruh eksperimen bisa diulang.
(() => {
  const sum = (values) => values.reduce((a, b) => a + b, 0);
  const mean = (values) => (values.length ? sum(values) / values.length : null);

  function analyze(data, year, skipZero) {
    const all = data.filter((r) => r.year === year);
    const complete = all.filter((r) => r.waste !== null && r.water !== null);
    const pairs = complete.filter((r) => !skipZero || r.waste !== 0);
    const xMean = mean(pairs.map((r) => r.waste)),
      yMean = mean(pairs.map((r) => r.water));
    const xx = sum(pairs.map((r) => (r.waste - xMean) ** 2));
    const yy = sum(pairs.map((r) => (r.water - yMean) ** 2));
    const xy = sum(pairs.map((r) => (r.waste - xMean) * (r.water - yMean)));
    const corr = xx && yy ? xy / Math.sqrt(xx * yy) : null;
    const slope = xx ? xy / xx : null;
    return {
      all,
      complete,
      pairs,
      xMean,
      yMean,
      corr,
      slope,
      zeros: all.filter((r) => r.waste === 0),
      missing: all.filter((r) => r.waste === null || r.water === null),
      rows: all.map((r) => ({
        ...r,
        included: pairs.includes(r),
        shown: skipZero && r.waste === 0 ? null : r.waste,
      })),
    };
  }

  // Prioritas relatif terhadap nilai maksimum pada kelompok yang memenuhi syarat.
  // Nominal berupa juta rupiah bulat. Metode sisa terbesar menjaga total tepat.
  function simulate(data, amount, weights) {
    const keys = ['damaged', 'risk', 'population'];
    const active = data.filter((r) => r.damaged > 0 && r.risk != null && r.population != null);
    const max = keys.map((k) => Math.max(0, ...active.map((r) => r[k])));
    const weightSum = sum(weights);
    if (!weightSum) throw Error('Pilih sekurangnya satu bobot positif.');
    const fractions = weights.map((w) => w / weightSum);
    const rows = data.map((r) => {
      const available = r.damaged !== null;
      const eligible = active.includes(r);
      const score = eligible
        ? sum(keys.map((k, i) => (max[i] ? (100 * fractions[i] * r[k]) / max[i] : 0)))
        : available
          ? 0
          : null;
      return { ...r, eligible, score, budget: available ? 0 : null };
    });
    const total = sum(rows.filter((r) => r.eligible).map((r) => r.score));
    const million = amount * 1000;
    if (total) {
      const targets = rows
        .filter((r) => r.eligible)
        .map((r) => {
          const exact = (million * r.score) / total;
          r.budget = Math.floor(exact);
          return { r, fraction: exact - r.budget };
        })
        .sort((a, b) => b.fraction - a.fraction || a.r.id.localeCompare(b.r.id));
      const left = million - sum(targets.map((t) => t.r.budget));
      for (let i = 0; i < left; i++) targets[i].r.budget++;
    }
    const ranked = rows
      .filter((r) => r.eligible)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return { rows, ranked, fractions, max };
  }
  window.petaModel = { analyze, simulate, sum, mean };
})();
