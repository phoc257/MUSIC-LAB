import { ReactNode, useState } from 'react';
import { NotificationItem, TabId } from '../types/music';
import { PlayingTrackMeta } from '../utils/audioEngine';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  streakDays: number;
  avatarUrl: string;
  userName: string;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNotificationClick: (item: NotificationItem) => void;
  playingTrack: PlayingTrackMeta | null;
  onStopPlayback: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'settings', label: '設定', icon: 'settings' },
  { id: 'ai-explore', label: 'AI 探索', icon: 'auto_awesome' },
  { id: 'home', label: '首頁', icon: 'home' },
  { id: 'learn', label: '學習', icon: 'school' },
  { id: 'community', label: '社群平台', icon: 'forum' },
];

export function AppShell({
  activeTab,
  onSelectTab,
  streakDays,
  avatarUrl,
  userName,
  notifications,
  onMarkAllRead,
  onNotificationClick,
  playingTrack,
  onStopPlayback,
  children,
}: AppShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-200">
      <div className="min-h-screen max-w-md md:max-w-3xl lg:max-w-5xl mx-auto bg-light-surface dark:bg-dark-surface flex flex-col relative pb-28">
        {/* Top App Header */}
        <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-light-primary rounded-lg"
          >
            <div className="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm shrink-0">
              <span
                className="material-symbols-outlined text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                music_note
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-lg-mobile text-light-primary dark:text-dark-primary leading-none tracking-tight whitespace-nowrap">
                MUSIC LAB
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                音樂編曲實驗室
              </p>
            </div>
          </button>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {/* Streak Badge */}
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              title="連續打卡天數"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-accent-sun text-on-accent-sun tabular-nums shadow-sm shrink-0 whitespace-nowrap min-h-[36px] hover:opacity-90 transition-opacity"
            >
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                local_fire_department
              </span>
              <span className="font-body text-label-sm whitespace-nowrap">{streakDays}天</span>
            </button>

            {/* Notification Button */}
            <div className="relative shrink-0">
              <button
                type="button"
                aria-label="查看通知"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  notifications
                </span>
              </button>
              {unreadCount > 0 && (
                <span
                  role="status"
                  aria-label="有新通知"
                  className="absolute top-2 right-2 inline-block w-2.5 h-2.5 rounded-full bg-light-secondary dark:bg-dark-secondary ring-2 ring-light-surface dark:ring-dark-surface pointer-events-none"
                />
              )}

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-md z-40 flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                      通知中心
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="font-body text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                      >
                        全部標為已讀
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-gutter-xs max-h-64 overflow-y-auto">
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onNotificationClick(item);
                          setNotifOpen(false);
                        }}
                        className={`text-left rounded-lg p-gutter-sm border transition-colors ${
                          item.unread
                            ? 'bg-light-primary-container/50 dark:bg-dark-primary-container/25 border-light-primary/30 dark:border-dark-primary/30'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container border-transparent'
                        } hover:bg-light-primary-container/80 dark:hover:bg-dark-surface-container-high`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                            {item.title}
                          </span>
                          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                            {item.time}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 text-pretty">
                          {item.body}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar */}
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              aria-label={`前往 ${userName} 的個人設定`}
              className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-light-primary"
            >
              <SafeImage
                src={avatarUrl}
                alt={`${userName}的個人頭像`}
                fallbackIcon="person"
                className="w-10 h-10 rounded-full object-cover border-2 border-light-primary-container dark:border-dark-primary-container"
              />
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-section">
          {children}
        </main>

        {/* Mini Audio Bar when synthesizing */}
        {playingTrack && (
          <div className="fixed bottom-[76px] left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md md:max-w-lg z-30 rounded-full bg-light-inverse-surface dark:bg-dark-surface-container-highest text-light-inverse-on-surface dark:text-dark-on-surface px-4 py-2 shadow-lg flex items-center justify-between gap-3 border border-light-outline-variant/40 dark:border-dark-outline-variant">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="material-symbols-outlined text-lg text-accent-sun shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                graphic_eq
              </span>
              <div className="min-w-0">
                <p className="font-body text-label-sm truncate">正在試聽：{playingTrack.title}</p>
                <p className="font-mono text-[11px] opacity-80 tabular-nums truncate">
                  {playingTrack.artist} ・ {playingTrack.bpm} BPM
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onStopPlayback}
              aria-label="停止播放"
              className="shrink-0 w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center hover:opacity-90"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                stop
              </span>
            </button>
          </div>
        )}

        {/* Bottom 5-Tab Navigation Bar */}
        <nav
          aria-label="主要導覽"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-3xl lg:max-w-5xl z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-xs py-2 shadow-lg md:rounded-t-xl md:border-x"
        >
          <ul className="grid grid-cols-5 items-center gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] flex flex-col items-center justify-center gap-gutter-xs py-1 rounded-lg transition-colors duration-state-change whitespace-nowrap ${
                      isActive
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-body text-label-sm whitespace-nowrap">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
