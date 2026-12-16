import { FormEvent, useState } from 'react';
import { HistoryItem, PracticeRecord, TabId, TrackItem } from '../types/music';
import { PlayingTrackMeta } from '../utils/audioEngine';
import { SafeImage } from '../components/SafeImage';

interface SettingsViewProps {
  userName: string;
  onUpdateUserName: (name: string) => void;
  avatarUrl: string;
  exp: number;
  streakDays: number;
  accuracyRate: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  uploadedTracks: TrackItem[];
  likedTracks: TrackItem[];
  historyItems: HistoryItem[];
  practiceRecords: PracticeRecord[];
  playingTrack: PlayingTrackMeta | null;
  onTogglePlay: (track: TrackItem) => void;
  onToggleLike: (trackId: string) => void;
  onClearHistory: () => void;
  onNavigate: (tab: TabId) => void;
}

export function SettingsView({
  userName,
  onUpdateUserName,
  avatarUrl,
  exp,
  streakDays,
  accuracyRate,
  darkMode,
  onToggleDarkMode,
  uploadedTracks,
  likedTracks,
  historyItems,
  practiceRecords,
  playingTrack,
  onTogglePlay,
  onToggleLike,
  onClearHistory,
  onNavigate,
}: SettingsViewProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState(userName);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (draftName.trim()) {
      onUpdateUserName(draftName.trim());
    }
    setEditOpen(false);
  };

  return (
    <div className="flex flex-col gap-section">
      {/* User Profile Banner */}
      <section
        aria-label="個人音樂檔案"
        className="rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm flex items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md min-w-0">
          <SafeImage
            src={avatarUrl}
            alt={`${userName}頭像`}
            fallbackIcon="person"
            className="w-14 h-14 rounded-full object-cover border-2 border-light-surface-container-lowest dark:border-dark-surface-container-low shadow-sm shrink-0"
          />
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center gap-gutter-xs">
              <h2 className="font-body text-title-md text-light-on-primary-container dark:text-dark-on-primary-container truncate">
                {userName}
              </h2>
              <span className="px-gutter-sm py-0.5 rounded-full bg-accent-mint text-on-accent-mint font-body text-label-sm whitespace-nowrap shrink-0">
                LV.4
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-primary-container dark:text-dark-on-primary-container opacity-90 truncate tabular-nums">
              累積 {exp.toLocaleString()} EXP ・ 連續打卡 {streakDays} 天
            </p>
          </div>
        </div>
        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? '切換為淺色主題' : '切換為深色主題'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDraftName(userName);
              setEditOpen(true);
            }}
            aria-label="編輯個人設定"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              tune
            </span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-section items-start">
        {/* Section 1: 已上傳作品 */}
        <section aria-labelledby="uploaded-tracks-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="uploaded-tracks-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              已上傳作品
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm tabular-nums whitespace-nowrap">
              {uploadedTracks.length} 首作品
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {uploadedTracks.map((track) => {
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
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {track.title}
                      </h3>
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span
                          className={`px-gutter-sm py-0.5 rounded-full font-mono text-label-sm tabular-nums whitespace-nowrap ${
                            track.license === 'open'
                              ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                              : 'bg-accent-mint text-on-accent-mint'
                          }`}
                        >
                          {track.bpm} BPM
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap tabular-nums">
                          ♥ {track.likes} ・ {track.license === 'open' ? '開放授權' : '僅供試聽'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePlay(track)}
                    aria-label={`${isPlaying ? '暫停' : '試聽'}${track.title}`}
                    className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-state-change ${
                      isPlaying
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-light-primary hover:text-light-on-primary'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 2: 瀏覽紀錄 */}
        <section aria-labelledby="browsing-history-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="browsing-history-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              瀏覽紀錄
            </h2>
            {historyItems.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
              >
                清除紀錄
              </button>
            )}
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            {historyItems.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-3 text-center">
                目前沒有瀏覽紀錄
              </p>
            ) : (
              historyItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.targetTab)}
                  className={`text-left flex items-center justify-between gap-gutter-sm hover:opacity-85 ${
                    idx < historyItems.length - 1
                      ? 'pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.iconBgClass}`}
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        {item.icon}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {item.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {item.category} ・ {item.timeLabel}
                      </span>
                    </div>
                  </div>
                  <span
                    className="material-symbols-outlined text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Section 3: 說讚的歌曲 */}
        <section aria-labelledby="liked-songs-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="liked-songs-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              說讚的歌曲
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-sm tabular-nums whitespace-nowrap">
              {likedTracks.length} 首
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {likedTracks.length === 0 ? (
              <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                尚未有說讚的歌曲，快去首頁或社群探索好聽的編曲吧！
              </div>
            ) : (
              likedTracks.map((track) => {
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
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {track.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                          {track.artist} ・ {track.bpm} BPM
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleLike(track.id)}
                        aria-label={`取消說讚${track.title}`}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-secondary dark:text-dark-secondary transition-colors duration-state-change"
                      >
                        <span
                          className="material-symbols-outlined text-lg"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePlay(track)}
                        aria-label={`${isPlaying ? '暫停' : '播放'}${track.title}`}
                        className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-state-change ${
                          isPlaying
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-light-primary hover:text-light-on-primary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-lg"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          {isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Section 4: 練習紀錄 */}
        <section aria-labelledby="practice-records-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="practice-records-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              練習紀錄
            </h2>
            <span className="font-body text-label-lg text-light-primary dark:text-dark-primary whitespace-nowrap tabular-nums">
              本週 {accuracyRate}% 正確率
            </span>
          </div>

          <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            {practiceRecords.map((rec, idx) => (
              <div
                key={rec.id}
                className={`flex items-center justify-between gap-gutter-sm ${
                  idx < practiceRecords.length - 1
                    ? 'pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {rec.title}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {rec.subtitle}
                  </span>
                </div>
                <span
                  className={`px-gutter-sm py-0.5 rounded-full font-mono text-label-sm tabular-nums whitespace-nowrap shrink-0 ${rec.badgeClass}`}
                >
                  {rec.expLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Edit Profile & Preferences Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 dark:bg-dark-scrim/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-t-3xl md:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-2xl flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface">
                個人檔案與偏好設定
              </h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="關閉設定"
                className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="profile-name-input"
                className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                音樂人暱稱
              </label>
              <input
                id="profile-name-input"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md">
              <div>
                <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                  深色實驗室主題
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  夜間編曲護眼模式
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className={`px-gutter-md py-2 rounded-full font-body text-label-sm ${
                  darkMode
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'bg-light-primary text-light-on-primary'
                }`}
              >
                {darkMode ? '已開啟深色' : '切換深色'}
              </button>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              儲存設定
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
