(() => {
  "use strict";
  const { shuffled } = BystroEngine;
  const intervals = [1, 3, 7, 30];

  // Count local calendar days. Clock changes at daylight saving boundaries do not change the interval.
  function today(date = new Date()) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  }
  function schedule(previous, independent, day = today()) {
    if (independent && previous?.dueDay > day) {
      return { stage: previous.stage, dueDay: previous.dueDay };
    }
    const stage = independent && previous?.dueDay <= day ? Math.min(previous.stage + 1, intervals.length - 1) : 0;
    return { stage, dueDay: day + intervals[stage] };
  }
  function nextReview(items, day = today()) {
    const dates = Object.values(items || {}).map(item => item.dueDay).filter(Number.isInteger);
    if (!dates.length) return "";
    const due = dates.filter(d => d <= day).length;
    if (due) return "Dnes na zopakovanie · " + due;
    const date = Math.min(...dates);
    if (date === day + 1) return "Ďalšie opakovanie zajtra";
    return "Ďalšie opakovanie " + new Date(date * 86400000).toLocaleDateString("sk-SK", {
      day: "numeric", month: "numeric", timeZone: "UTC"
    });
  }

  // Keep the option order stable when revisiting a question or reopening the app.
  function question(item) {
    return { order: shuffled(item.options.map((_, i) => i), Math.random), attempts: [], solved: false, hints: 0 };
  }
  function choose(progress, index) {
    if (progress.solved || !progress.order.includes(index) || progress.attempts.includes(index)) return;
    progress.attempts.push(index);
    progress.solved = index === 0;
  }
  function storyFor(state, id = state.caseId) {
    const game = state.cases?.[id];
    return game && !game.edition ? BystroOriginalCases[id] : BystroCases[id];
  }
  function startCase(state, id) {
    const story = BystroCases[id];
    state.cases ??= {};
    state.caseId = id;
    state.cases[id] ??= { edition: 2, solved: [], current: question(story.steps[0]) };
  }
  function caseAnswer(state, index) {
    const story = storyFor(state);
    const game = state.cases[state.caseId];
    const step = game.current;
    if (!step || step.solved) return;
    choose(step, index);
    if (!step.solved || game.solved.length + 1 < story.steps.length) return;
    const clues = [...game.solved, step];
    const independent = clues.filter(c => !c.hints && c.attempts.length === 1).length;
    const misses = clues.filter(c => c.attempts.length > 1).length;
    const practice = clues.findIndex(c => c.hints || c.attempts.length > 1);
    state.history.unshift({
      mystery: true, date: Date.now(),
      report: {
        types: "Záhada · " + story.title,
        success: "Vyriešené všetky stopy. Na prvý pokus bez pomoci " + independent + " z " + clues.length + ".",
        repeated: misses > 1 ? "Pri viacerých stopách bolo treba opraviť prvý odhad." : "Zatiaľ sa neukázala.",
        next: practice < 0 ? "Porozprávaj, ako jednotlivé stopy do seba zapadli." :
          "Vysvetli, ako si prišla na túto stopu. „" + story.steps[practice].evidence + "“"
      }
    });
  }
  function advanceCase(state) {
    const story = storyFor(state);
    const game = state.cases[state.caseId];
    if (!game.current?.solved) return;
    game.solved.push(game.current);
    const step = story.steps[game.solved.length];
    game.current = step ? question(step) : null;
  }
  globalThis.BystroStudy = { today, schedule, nextReview, question, choose, storyFor, startCase, caseAnswer, advanceCase };
})();
