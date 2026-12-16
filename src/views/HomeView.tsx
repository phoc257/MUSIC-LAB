import { useState } from 'react';
import { STITCH_IMAGES } from '../data/initialData';
import { CourseItem, TabId, TrackItem } from '../types/music';
import { PlayingTrackMeta } from '../utils/audioEngine';
import { SafeImage } from '../components/SafeImage';

interface HomeViewProps {
  checkedInToday: boolean;
  onDailyCheckIn: () => void;
  streakDays: number;
  courses: CourseItem[];
  onOpenCourse: (course: CourseItem) => void;
  tracks: TrackItem[];
  onToggleLike: (trackId: string) => void;
  playingTrack: PlayingTrackMeta | null;
  onTogglePlay: (track: TrackItem) => void;
  onNavigate: (tab: TabId) => void;
}

const WEEK_DAYS = [
  { label: '一', state: 'done' },
  { label: '二', state: 'done' },
  { label: '三', state: 'done' },
  { label: '四', state: 'done' },
  { label: '五', state: 'today' },
  { label: '六', state: 'upcoming' },
  { label: '日', state: 'upcoming' },
] as const;

export function HomeView({
  checkedInToday,
  onDailyCheckIn,
  streakDays,
  courses,
  onOpenCourse,
  tracks,
  onToggleLike,
  playingTrack,
  onTogglePlay,
  onNavigate,
}: HomeViewProps) {
  const [activeFeedTab, setActiveFeedTab] = useState<'hot' | 'new'>('hot');

  const hotTracks = tracks.filter((t) => t.isHot);
  const newTracks = tracks.filter((t) => t.isNew);
  const visibleTracks = activeFeedTab === 'hot' ? hotTracks : newTracks;

  return (
    <>
      {/* Section 1: 每日基礎練習打卡 (Daily Quest Hero) */}
      <section aria-labelledby="daily-quest-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="daily-quest-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            今日音樂任務
          </h2>
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-accent-mint text-on-accent-mint tabular-nums whitespace-nowrap"
          >
            <span className="font-body text-label-sm">
              {checkedInToday ? '已領取 +50 EXP' : '+50 EXP'}
            </span>
          </span>
        </div>

        <article className="rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-lg shadow-sm border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <SafeImage
              src={STITCH_IMAGES.heroMascotSynth}
              alt="可愛合成器小夥伴插畫"
              fallbackIcon="piano"
              className="w-20 h-20 rounded-lg object-cover shrink-0 border-2 border-light-surface-container-lowest dark:border-dark-surface-container-low shadow-sm"
            />
            <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
              <div className="flex items-center gap-gutter-xs flex-wrap">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-body text-label-sm whitespace-nowrap">
                  每日打卡 {checkedInToday ? '2/3' : '1/3'}
                </span>
                <span className="font-mono text-mono-md text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums whitespace-nowrap">
                  120 BPM
                </span>
              </div>
              <h3 className="font-body text-title-md text-light-on-primary-container dark:text-dark-on-primary-container text-balance">
                節奏模仿與和弦聽力挑戰
              </h3>
              <p className="font-body text-body-sm text-light-on-primary-container dark:text-dark-on-primary-container opacity-90 text-pretty">
                完成 3 分鐘聽力練習，延續你的 {streakDays} 天閃耀紀錄！
              </p>
            </div>
          </div>

          {/* Weekly Progress Dots + Check-in CTA */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-lg px-gutter-sm py-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              {WEEK_DAYS.map((day) => {
                const isDone = day.state === 'done' || (day.state === 'today' && checkedInToday);
                const isToday = day.state === 'today' && !checkedInToday;
                return (
                  <span
                    key={day.label}
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-body text-label-sm ${
                      isDone
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : isToday
                          ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {day.label}
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onDailyCheckIn}
              disabled={checkedInToday}
              className={`shrink-0 inline-flex items-center justify-center gap-gutter-xs px-gutter-md min-h-[44px] py-2 rounded-full shadow-sm transition-transform duration-state-change whitespace-nowrap ${
                checkedInToday
                  ? 'bg-success text-on-success cursor-default'
                  : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-95'
              }`}
            >
              <span className="font-body text-label-lg">
                {checkedInToday ? '已完成打卡' : '立即打卡'}
              </span>
            </button>
          </div>
        </article>
      </section>

      {/* Section 2: AI 核心捷徑 */}
      <section aria-labelledby="ai-shortcuts-heading" className="flex flex-col gap-gutter-sm">
        <h2
          id="ai-shortcuts-heading"
          className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
        >
          AI 音樂魔法助手
        </h2>
        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-left h-full rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change flex flex-col justify-between gap-gutter-sm"
          >
            <div className="w-10 h-10 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                smart_toy
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-body text-title-md text-light-on-secondary-container dark:text-dark-on-secondary-container">
                AI 音樂小老師
              </h3>
              <p className="font-body text-body-sm text-light-on-secondary-container dark:text-dark-on-secondary-container opacity-85 text-balance">
                自由發問與和弦測驗
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-explore')}
            className="text-left h-full rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change flex flex-col justify-between gap-gutter-sm"
          >
            <div className="w-10 h-10 rounded-full bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                auto_awesome
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-body text-title-md text-light-on-tertiary-container dark:text-dark-on-tertiary-container">
                AI 曲風辨識
              </h3>
              <p className="font-body text-body-sm text-light-on-tertiary-container dark:text-dark-on-tertiary-container opacity-85 text-balance">
                貼上連結解析編曲
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Section 3: 推薦課程 */}
      <section aria-labelledby="recommended-courses-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="recommended-courses-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            為你推薦的課程
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
          >
            <span>全部課程</span>
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onOpenCourse(course)}
              className="text-left h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm hover:border-light-primary dark:hover:border-dark-primary active:scale-[0.99] transition-all duration-state-change flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-gutter-sm w-full">
                <SafeImage
                  src={course.coverUrl}
                  alt={course.title}
                  fallbackIcon="school"
                  className="w-full h-24 md:h-32 rounded-lg object-cover"
                />
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className={`self-start px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap ${
                      course.badgeStyle === 'primary'
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-accent-peach text-on-accent-peach'
                    }`}
                  >
                    {course.category}
                  </span>
                  <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface text-balance">
                    {course.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {course.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-gutter-xs w-full">
                <div className="flex items-center justify-between font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span>學習進度</span>
                  <span>{course.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      course.badgeStyle === 'primary'
                        ? 'bg-light-primary dark:bg-dark-primary'
                        : 'bg-light-secondary dark:bg-dark-secondary'
                    }`}
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 4: 社群熱門作品 */}
      <section aria-labelledby="community-tracks-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="community-tracks-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            社群熱門編曲
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
          >
            <span>排行榜</span>
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <div
            role="tablist"
            aria-label="熱門作品分類"
            className="inline-flex self-start items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFeedTab === 'hot'}
              onClick={() => setActiveFeedTab('hot')}
              className={`px-gutter-md py-gutter-xs min-h-[40px] rounded-full font-body text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                activeFeedTab === 'hot'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              本週熱門
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeFeedTab === 'new'}
              onClick={() => setActiveFeedTab('new')}
              className={`px-gutter-md py-gutter-xs min-h-[40px] rounded-full font-body text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                activeFeedTab === 'new'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              最新上傳
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
            {visibleTracks.map((track) => {
              const isPlaying = playingTrack?.id === track.id;
              return (
                <article
                  key={track.id}
                  className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeImage
                      src={track.coverUrl}
                      alt={`${track.title}封面`}
                      fallbackIcon="album"
                      className="w-14 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {track.title}
                      </h3>
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {track.artist}
                        </span>
                        <span className="px-gutter-sm py-0.5 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap">
                          {track.bpm} BPM
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={`喜歡${track.title}`}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-sm min-h-[40px] py-gutter-xs rounded-full transition-colors duration-state-change tabular-nums ${
                        track.isLiked
                          ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-secondary dark:text-dark-secondary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-base"
                        style={{ fontVariationSettings: track.isLiked ? "'FILL' 1" : "'FILL' 0" }}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span className="font-body text-label-sm">{track.likes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePlay(track)}
                      aria-label={`${isPlaying ? '暫停' : '試聽'}${track.title}`}
                      className={`inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors duration-state-change active:scale-95 ${
                        isPlaying
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-light-primary hover:text-light-on-primary'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-xl"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
