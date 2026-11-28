(function (root) {
  const rules = {
    advance(state, dt, moving) {
      return { distance: state.distance + 18 * dt, gap: Math.max(0, Math.min(100, state.gap + (moving ? 1.8 : -6) * dt)) };
    },
    outcome(state) { return state.gap <= 0 ? 'caught' : state.distance >= 1000 ? 'escaped' : 'running'; },
    hazardKind(index, random) { return index === 0 ? 'oven' : index === 1 ? 'knife' : random < 0.5 ? 'oven' : 'knife'; }
  };
  if (typeof module !== 'undefined') module.exports = rules;
  root.GameRules = rules;
})(typeof globalThis !== 'undefined' ? globalThis : window);
