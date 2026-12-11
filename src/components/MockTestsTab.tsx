import React, { useState } from 'react';
import { getTodayStr } from '../utils';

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
const field = 'w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-400';
const card = 'rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6';
const label = 'block space-y-1.5 text-sm text-slate-300';

export default function MockTestsTab({ records, onSave, onRemove, examName }: {
  records: MockRecord[]; onSave: (record: MockRecord) => boolean;
  onRemove: (id: string) => boolean; examName: string;
}) {
  const [exam, setExam] = useState(examName);
  const [name, setName] = useState('');
  const [date, setDate] = useState(getTodayStr);
  const [total, setTotal] = useState('');
  const [correct, setCorrect] = useState('');
  const [wrong, setWrong] = useState('');
  const [skipped, setSkipped] = useState('');
  const [positive, setPositive] = useState('');
  const [negative, setNegative] = useState('');
  const [minutes, setMinutes] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const t = Number(total), c = Number(correct), w = Number(wrong), p = Number(positive), n = Number(negative), m = Number(minutes), s = Number(skipped);
  const valid = name.trim() && exam.trim() && date && [t,c,w,p,n,m,s].every(Number.isFinite) && [total,correct,wrong,positive,negative,minutes,skipped].every(v=>v.trim() !== '') &&
    Number.isInteger(t) && Number.isInteger(c) && Number.isInteger(w) && t > 0 && c >= 0 && w >= 0 && Number.isInteger(s) && s >= 0 && c + w + s === t && p > 0 && n >= 0 && m > 0 && correct !== '' && wrong !== '';
  const accuracy = c + w > 0 ? 100*c/(c+w) : 0;
  const score = c*p-w*n;
  const ordered = [...records].sort((a,b) => b.date.localeCompare(a.date));
  const latest = ordered[0];
  const attempts = records.reduce((s,r)=>s+r.correct+r.wrong,0);
  const avgAccuracy = attempts ? records.reduce((s,r)=>s+r.correct,0)/attempts*100 : 0;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {setMessage('Enter your marking scheme and duration. Correct + incorrect + skipped must equal total questions.'); return;}
    const record: MockRecord = {id: crypto.randomUUID(), exam:exam.trim(), name:name.trim(), date, total:t, correct:c, wrong:w, positive:p, negative:n, minutes:m, notes:notes.trim()};
    if (onSave(record)) {setName('');setCorrect('');setWrong('');setSkipped('');setNotes('');setMessage('Mock result saved on this device.');}
    else setMessage('Unable to save. Check browser storage and try again.');
  };
  return <section className="space-y-6">
    <div className="space-y-2"><p className="text-xs font-semibold tracking-widest uppercase text-emerald-400">Performance lab</p><h2 className="text-3xl font-bold tracking-tight">Mock tests & practice</h2><p className="text-slate-400 text-sm">Record tests taken anywhere, including coaching platforms and offline papers. Set the marking scheme for each paper.</p></div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className={card}><p className="text-sm text-slate-400">Tests recorded</p><p className="mt-2 text-3xl font-semibold">{records.length}</p></div>
      <div className={card}><p className="text-sm text-slate-400">Overall question accuracy</p><p className="mt-2 text-3xl font-semibold">{attempts ? avgAccuracy.toFixed(1)+'%' : '—'}</p></div>
      <div className={card}><p className="text-sm text-slate-400">Latest score</p><p className="mt-2 text-3xl font-semibold">{latest ? mockScore(latest).toFixed(2) : '—'}{latest && <span className="text-sm text-slate-400"> / {latest.total*latest.positive}</span>}</p></div>
    </div>
    <div className="grid lg:grid-cols-2 gap-5">
      <form className={card+' space-y-4'} onSubmit={submit}>
        <h3 className="text-lg font-semibold">Record a test</h3><p className="text-xs text-slate-400">Enter the rules for your paper. Use 0 for no negative marking. Enter the penalty as a positive amount. Skipped questions earn zero marks in this model.</p>
        <label className={label}>Exam / paper<input className={field} required value={exam} onChange={e=>setExam(e.target.value)} maxLength={100}/></label>
        <label className={label}>Test name<input className={field} required value={name} onChange={e=>setName(e.target.value)} placeholder="Full mock 01 / sectional test" maxLength={120}/></label>
        <div className="grid grid-cols-2 gap-3">
        <label className={label}>Date<input className={field} type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label className={label}>Duration (minutes)<input className={field} type="number" min="1" required value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
        {([{title:'Total questions',v:total,set:setTotal,min:1},{title:'Correct',v:correct,set:setCorrect,min:0},{title:'Incorrect',v:wrong,set:setWrong,min:0},{title:'Skipped / unattempted',v:skipped,set:setSkipped,min:0},{title:'Marks per correct',v:positive,set:setPositive,min:0.01},{title:'Penalty per wrong',v:negative,set:setNegative,min:0}]).map(f=><label key={f.title} className={label}>{f.title}<input className={field} type="number" min={f.min} step={f.title.includes('Marks')||f.title.includes('Penalty')?'any':'1'} required value={f.v} onChange={e=>f.set(e.target.value)}/></label>)}
        <div className="rounded-xl bg-slate-950 p-3 text-sm text-slate-400">Attempted <p className="text-xl text-white">{c+w}</p><button type="button" className="mt-2 text-emerald-300 underline" disabled={c+w>t || !total} onClick={()=>setSkipped(String(t-c-w))}>Calculate skipped</button></div>
        </div>
        <div className="rounded-xl bg-emerald-950/50 border border-emerald-900 p-3 text-sm text-emerald-200">Score: {valid?score.toFixed(2):'—'} · Accuracy: {valid?accuracy.toFixed(1)+'%':'—'}</div>
        {!valid && <p className="text-xs text-amber-300">Complete all fields; correct + incorrect + skipped must equal total questions.</p>}
        <label className={label}>Mistakes & next revision<textarea className={field} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} maxLength={4000} placeholder="What went wrong? What will you revise?"/></label>
        <button className="w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300" type="submit">Save test result</button>
        {message && <p role="status" className="text-sm text-slate-300">{message}</p>}
      </form>
      <div className={card+' space-y-4'}><h3 className="text-lg font-semibold">Test history</h3>
        {!ordered.length && <p className="text-sm text-slate-400">No tests recorded yet. Start with your next mock or practice paper.</p>}
        {ordered.map(r=><article key={r.id} className="rounded-xl border border-slate-700 p-4 space-y-2"><div className="flex justify-between gap-2"><div className="min-w-0"><h4 className="font-semibold break-words">{r.name}</h4><p className="text-xs text-slate-400 break-words">{r.exam} · {r.date}</p></div><p className="font-bold text-emerald-300 whitespace-nowrap">{mockScore(r).toFixed(2)} / {r.total*r.positive}</p></div><p className="text-xs text-slate-300">{r.correct} correct · {r.wrong} wrong · {r.total-r.correct-r.wrong} skipped · {r.minutes} min</p><p className="text-xs text-slate-400">Accuracy: {r.correct+r.wrong ? (100*r.correct/(r.correct+r.wrong)).toFixed(1):'0'}%</p><details className="rounded-lg bg-slate-950/70 p-3"><summary className="cursor-pointer text-sm font-semibold text-emerald-300">Your personalized next steps</summary><ul className="mt-2 list-disc pl-4 space-y-2 text-sm text-slate-300">{mockGuidance(r).map(t=><li key={t}>{t}</li>)}</ul><p className="mt-2 text-xs text-slate-400">Rule-based guidance from your recorded results, not a prediction of exam selection.</p></details>{r.notes && <p className="text-sm whitespace-pre-wrap break-words text-slate-300">{r.notes}</p>}<button type="button" className="text-xs text-rose-300 hover:underline" onClick={()=>{if(confirm('Delete this test record?') && !onRemove(r.id))setMessage('Unable to delete record.');}}>Delete result</button></article>)}
      </div>
    </div>
    <p className="text-xs text-slate-400">Mock durations are recorded separately from study sessions to avoid counting the same time twice. Use the study stopwatch while taking a test if you want it included in your study hours.</p>
  </section>;
}
