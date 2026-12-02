// Kind, concrete feedback for a wrong answer. Pure functions: no DOM, no SDK.

/** Explain why `response` is wrong for `a × b`, given `error` from classifyError(). */
export function explainMistake(a, b, response, error) {
  const expected = a * b;
  switch (error?.type) {
    case 'buurtafel':
      if (error.a !== a) {
        return `Bijna! ${a} × ${b} = ${expected}. Jij gaf ${response} — dat is ${error.a} × ${b}, de buurtafel.`;
      }
      return `Bijna! ${a} × ${b} = ${expected}. Jij gaf ${response} — dat is ${a} × ${error.b}, ` +
        `één stapje ${error.b > b ? 'te ver' : 'te vroeg'} in de tafel van ${a}.`;
    case 'optelling':
      return `Kijk goed naar het teken! Jij gaf ${response}, dat is ${a} + ${b}. Maar ${a} × ${b} = ${expected}.`;
    case 'omgewisseld':
      return `Bijna! ${a} × ${b} = ${expected}. Jij schreef ${response}: de cijfers staan omgewisseld.`;
    default: {
      if (b === 1) return `Nog niet. ${a} × 1 = ${a}: één keer ${a} is gewoon ${a}.`;
      const jumps = Array.from({ length: b }, (_, i) => a * (i + 1)).join(', ');
      return `Nog niet. ${a} × ${b} = ${expected}. Tel maar mee in sprongen van ${a}: ${jumps}.`;
    }
  }
}
