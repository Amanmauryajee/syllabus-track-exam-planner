export interface MockRecord {
  id: string; name: string; exam: string; date: string; total: number;
  correct: number; wrong: number; positive: number; negative: number;
  minutes: number; notes: string;
}
export const mockScore = (r: MockRecord) => r.correct * r.positive - r.wrong * r.negative;
export function mockGuidance(r: MockRecord): string[] {
  const attempted = r.correct + r.wrong;
  const skipped = r.total - attempted;
  const accuracy = attempted ? r.correct / attempted : 0;
  const advice: string[] = [];
  if (!attempted) return ['No questions were attempted. Review the paper untimed and identify topics you can solve before setting your next timed target.'];
  if (accuracy < 0.7) advice.push('Prioritize accuracy: classify incorrect answers as concept gaps, calculation errors, misreading or guesses. Revise the two most frequent causes before your next mock.');
  else if (accuracy < 0.85) advice.push('Build accuracy further: reattempt incorrect questions without seeing the solution, then practice similar questions.');
  else advice.push('Accuracy is strong in this test. Maintain it while gradually practicing more questions under time limits.');
  if (skipped > 0) advice.push(`Review the ${skipped} skipped questions. Separate unfamiliar topics from questions left due to time or deliberate risk avoidance. Do not assume every skip was a mistake.`);
  if (r.negative > 0 && r.wrong > 0) advice.push(`Negative marking cost ${(r.wrong*r.negative).toFixed(2)} marks. For a single-answer question, attempting has positive expected marks only if your estimated chance of being correct exceeds ${(100*r.negative/(r.positive+r.negative)).toFixed(1)}%. Avoid blind guesses when the risk is unfavorable.`);
  if (r.negative === 0 && skipped > 0) advice.push('With no wrong-answer penalty, consider attempting remaining questions when exam rules and time permit.');
  advice.push('Before the next mock: review mistakes, solve a short targeted practice set, and compare accuracy and attempt rate on a similar paper.');
  return advice;
}
