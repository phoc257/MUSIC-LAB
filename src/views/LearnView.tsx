import { FormEvent, useState } from 'react';
import { KnowledgeCategory, QuizQuestion } from '../types/music';
import { audioEngine, NOTE_FREQUENCIES } from '../utils/audioEngine';

interface LearnViewProps {
  accuracyRate: number;
  exp: number;
  badgesCount: number;
  quiz: QuizQuestion;
  onQuizCorrect: (quizTitle: string) => void;
  onReplaceQuiz: (nextQuiz: QuizQuestion) => void;
  knowledgeCategories: KnowledgeCategory[];
  onToggleUnitComplete: (categoryId: string, unitId: string) => void;
}

const PIANO_KEYS = [
  { note: 'C4', label: 'C', freq: NOTE_FREQUENCIES.C4 },
  { note: 'D4', label: 'D', freq: NOTE_FREQUENCIES.D4 },
  { note: 'E4', label: 'E', freq: NOTE_FREQUENCIES.E4 },
  { note: 'F4', label: 'F', freq: NOTE_FREQUENCIES.F4 },
  { note: 'G4', label: 'G', freq: NOTE_FREQUENCIES.G4 },
  { note: 'A4', label: 'A', freq: NOTE_FREQUENCIES.A4 },
  { note: 'B4', label: 'B', freq: NOTE_FREQUENCIES.B4 },
];

export function LearnView({
  accuracyRate,
  exp,
  badgesCount,
  quiz,
  onQuizCorrect,
  onReplaceQuiz,
  knowledgeCategories,
  onToggleUnitComplete,
}: LearnViewProps) {
  const [activeNoteLabel, setActiveNoteLabel] = useState(quiz.noteDisplay);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);

  const [questionInput, setQuestionInput] = useState('');
  const [tutorMessages, setTutorMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);

  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const activeCategory = knowledgeCategories.find((c) => c.id === openCategoryId) ?? null;

  const handlePianoClick = (note: string, freq: number) => {
    setPressedKey(note);
    setActiveNoteLabel(`${note} (${Math.round(freq)} Hz)`);
    audioEngine.playPianoNote(freq);
    window.setTimeout(() => setPressedKey(null), 180);
  };

  const handlePlayTargetChord = () => {
    setActiveNoteLabel(quiz.noteDisplay);
    audioEngine.playChord(quiz.notes, true);
  };

  const handleSelectOption = (idx: number, isCorrect: boolean) => {
    setSelectedOptionIdx(idx);
    if (isCorrect && !answeredCorrectly) {
      setAnsweredCorrectly(true);
      onQuizCorrect(quiz.question);
    }
  };

  const handleNewAiQuiz = async () => {
    setQuizLoading(true);
    setTutorError(null);
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: 'C大調音階與三和弦聽力' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '無法產生新測驗題目。');
      }
      const nextQuiz = data as QuizQuestion;
      onReplaceQuiz(nextQuiz);
      setActiveNoteLabel(nextQuiz.noteDisplay);
      setSelectedOptionIdx(null);
      setAnsweredCorrectly(false);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : '出題失敗，請稍後再試。');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAskTutor = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || tutorLoading) return;

    setTutorError(null);
    const nextHistory = [...tutorMessages, { role: 'user' as const, text: trimmed }];
    setTutorMessages(nextHistory);
    setQuestionInput('');
    setTutorLoading(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, history: nextHistory }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI 音樂小老師暫時無法回覆。');
      }
      setTutorMessages([...nextHistory, { role: 'model', text: data.answer }]);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : '提問失敗，請稍後再試。');
    } finally {
      setTutorLoading(false);
    }
  };

  const getStatusBadge = (cat: KnowledgeCategory) => {
    if (cat.completedCount >= cat.totalCount) {
      return {
        label: `已完成 ${cat.completedCount}/${cat.totalCount}`,
        cls: 'bg-accent-mint text-on-accent-mint',
      };
    }
    if (cat.completedCount > 0) {
      return {
        label: `進行中 ${cat.completedCount}/${cat.totalCount}`,
        cls:
          cat.id === 'cat-theory'
            ? 'bg-accent-sun text-on-accent-sun'
            : 'bg-accent-peach text-on-accent-peach',
      };
    }
    return {
      label: `未開始 0/${cat.totalCount}`,
      cls: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant',
    };
  };

  return (
    <>
      {/* Section 1: 音樂學習總覽與打卡數據 */}
      <section aria-labelledby="learn-stats-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="learn-stats-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            學習與每日打卡
          </h2>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-accent-mint text-on-accent-mint font-body text-label-sm tabular-nums whitespace-nowrap">
            LV.4 編曲新手
          </span>
        </div>

        <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
          <div className="rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center">
            <span className="font-headline text-headline-lg-mobile tabular-nums">{accuracyRate}%</span>
            <span className="font-body text-body-sm">練習正確率</span>
          </div>
          <div className="rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center">
            <span className="font-headline text-headline-lg-mobile tabular-nums">
              {exp.toLocaleString()}
            </span>
            <span className="font-body text-body-sm">累積 EXP</span>
          </div>
          <div className="rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container p-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center">
            <span className="font-headline text-headline-lg-mobile tabular-nums">{badgesCount}</span>
            <span className="font-body text-body-sm">獲得徽章</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-section items-start">
        {/* Section 2: AI 音樂小老師互動測驗 */}
        <section
          aria-labelledby="ai-coach-heading"
          className="lg:col-span-7 flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="ai-coach-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              AI 音樂小老師
            </h2>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={handleNewAiQuiz}
                disabled={quizLoading}
                className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
              >
                {quizLoading ? '出題中...' : 'AI 換新題'}
              </button>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-sm whitespace-nowrap">
                弱點強化推薦
              </span>
            </div>
          </div>

          <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <div className="w-10 h-10 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  smart_toy
                </span>
              </div>
              <div className="flex-1 flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                  {quiz.categoryLabel}
                </span>
                <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {quiz.question}
                </p>
              </div>
            </div>

            {/* 內嵌互動琴鍵（輔助試聽） */}
            <div className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between px-gutter-xs gap-2">
                <button
                  type="button"
                  onClick={handlePlayTargetChord}
                  className="inline-flex items-center gap-1 font-body text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container hover:underline"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    volume_up
                  </span>
                  <span>試聽題目音組（點擊琴鍵彈奏）</span>
                </button>
                <span className="font-mono text-label-sm text-light-primary dark:text-dark-on-primary-container tabular-nums">
                  {activeNoteLabel}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-gutter-xs">
                {PIANO_KEYS.map((keyItem) => {
                  const isHighlighted = quiz.notes.includes(keyItem.note);
                  const isPressed = pressedKey === keyItem.note;
                  return (
                    <button
                      key={keyItem.note}
                      type="button"
                      onClick={() => handlePianoClick(keyItem.note, keyItem.freq)}
                      className={`h-16 rounded-md border shadow-sm flex flex-col items-center justify-end pb-gutter-xs transition-transform duration-state-change active:scale-95 ${
                        isPressed
                          ? 'bg-accent-sun text-on-accent-sun border-light-primary scale-95'
                          : isHighlighted
                            ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary ring-1 ring-light-primary/30'
                            : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      <span className="font-mono text-label-sm">{keyItem.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiz Options */}
            <div className="grid grid-cols-3 gap-gutter-sm">
              {quiz.options.map((opt, idx) => {
                const isSelected = selectedOptionIdx === idx;
                let btnStyle =
                  'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container dark:hover:bg-dark-primary-container';
                if (isSelected && opt.isCorrect) {
                  btnStyle = 'bg-success text-on-success';
                } else if (isSelected && !opt.isCorrect) {
                  btnStyle =
                    'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container';
                }
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectOption(idx, opt.isCorrect)}
                    className={`min-h-[44px] py-2.5 px-gutter-sm rounded-full font-body text-label-lg transition-colors duration-state-change ${btnStyle}`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedOptionIdx !== null && quiz.options[selectedOptionIdx]?.isCorrect && (
              <div className="rounded-lg bg-accent-mint text-on-accent-mint p-gutter-sm flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-lg shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <p className="font-body text-body-sm text-pretty">{quiz.explanation}</p>
              </div>
            )}

            {selectedOptionIdx !== null && !quiz.options[selectedOptionIdx]?.isCorrect && (
              <div className="rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container p-gutter-sm flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                  info
                </span>
                <p className="font-body text-body-sm text-pretty">
                  再聽一次上方琴鍵的高低音距離，試試另一個選項！
                </p>
              </div>
            )}

            {/* Tutor Conversation Output */}
            {tutorMessages.length > 0 && (
              <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant max-h-56 overflow-y-auto">
                {tutorMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`rounded-lg px-gutter-sm py-2 font-body text-body-sm text-pretty ${
                      msg.role === 'user'
                        ? 'self-end bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container max-w-[85%]'
                        : 'self-start bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface max-w-[92%]'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
            )}

            {tutorError && (
              <div
                role="alert"
                className="rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container p-gutter-sm font-body text-body-sm"
              >
                {tutorError}
              </div>
            )}

            {/* 自由提問列 */}
            <form
              onSubmit={handleAskTutor}
              className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="自由提問，例如：EDM 的 Drop 怎麼做？"
                aria-label="向 AI 音樂小老師自由提問"
                className="flex-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <button
                type="submit"
                disabled={tutorLoading || !questionInput.trim()}
                aria-label="送出提問"
                className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-95 disabled:opacity-50 transition-transform duration-state-change"
              >
                <span
                  className={`material-symbols-outlined text-lg ${tutorLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                >
                  {tutorLoading ? 'progress_activity' : 'send'}
                </span>
              </button>
            </form>
          </article>
        </section>

        {/* Section 3: 五大音樂知識分類 */}
        <section
          aria-labelledby="knowledge-categories-heading"
          className="lg:col-span-5 flex flex-col gap-gutter-sm"
        >
          <h2
            id="knowledge-categories-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            音樂與樂理知識庫
          </h2>

          <div className="flex flex-col gap-gutter-sm">
            {knowledgeCategories.map((cat) => {
              const badge = getStatusBadge(cat);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setOpenCategoryId(cat.id)}
                  className="text-left rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:border-light-primary dark:hover:border-dark-primary active:scale-[0.99] transition-all flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div
                      className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${cat.iconBgClass}`}
                    >
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        {cat.icon}
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {cat.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm tabular-nums shrink-0 whitespace-nowrap ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Knowledge Unit Interactive Drawer */}
      {activeCategory && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 dark:bg-dark-scrim/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setOpenCategoryId(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl md:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-2xl max-h-[82vh] flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${activeCategory.iconBgClass}`}
                >
                  <span
                    className="material-symbols-outlined text-xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    {activeCategory.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {activeCategory.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {activeCategory.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenCategoryId(null)}
                aria-label="關閉知識單元"
                className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm overflow-y-auto pr-1">
              {activeCategory.units.map((unit) => (
                <div
                  key={unit.id}
                  className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {unit.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onToggleUnitComplete(activeCategory.id, unit.id)}
                      className={`shrink-0 px-gutter-sm py-1 rounded-full font-body text-label-sm whitespace-nowrap ${
                        unit.completed
                          ? 'bg-accent-mint text-on-accent-mint'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      }`}
                    >
                      {unit.completed ? '已完成' : '標記完成 (+20 EXP)'}
                    </button>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {unit.content}
                  </p>
                  {unit.demoNotes && unit.demoNotes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => audioEngine.playChord(unit.demoNotes!, true)}
                      className="self-start inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        volume_up
                      </span>
                      <span>試聽示範音階 ({unit.demoNotes.join(' - ')})</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
