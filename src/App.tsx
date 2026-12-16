import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SafeImage } from './components/SafeImage';
import {
  AI_PRESETS,
  INITIAL_COURSES,
  INITIAL_EXTERNAL_TRACKS,
  INITIAL_HISTORY,
  INITIAL_KNOWLEDGE_CATEGORIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRACTICE_RECORDS,
  INITIAL_QUIZ,
  INITIAL_TRACKS,
  STITCH_IMAGES,
} from './data/initialData';
import {
  CourseItem,
  HistoryItem,
  KnowledgeCategory,
  NotificationItem,
  PracticeRecord,
  QuizQuestion,
  TabId,
  TrackAnalysisResult,
  TrackItem,
} from './types/music';
import { audioEngine, PlayingTrackMeta } from './utils/audioEngine';
import { AiExploreView } from './views/AiExploreView';
import { CommunityView } from './views/CommunityView';
import { HomeView } from './views/HomeView';
import { LearnView } from './views/LearnView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [darkMode, setDarkMode] = useState(false);

  // User stats & profile
  const [userName, setUserName] = useState('小樂 Mochi');
  const [streakDays, setStreakDays] = useState(7);
  const [exp, setExp] = useState(1280);
  const [accuracyRate, setAccuracyRate] = useState(92);
  const [badgesCount, setBadgesCount] = useState(14);
  const [checkedInToday, setCheckedInToday] = useState(false);

  // Domain state
  const [tracks, setTracks] = useState<TrackItem[]>(INITIAL_TRACKS);
  const [externalTracks, setExternalTracks] = useState<TrackItem[]>(INITIAL_EXTERNAL_TRACKS);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [activeCourseModal, setActiveCourseModal] = useState<CourseItem | null>(null);
  const [knowledgeCategories, setKnowledgeCategories] = useState<KnowledgeCategory[]>(
    INITIAL_KNOWLEDGE_CATEGORIES,
  );
  const [quiz, setQuiz] = useState<QuizQuestion>(INITIAL_QUIZ);

  // AI Explore state
  const [aiSongUrl, setAiSongUrl] = useState(AI_PRESETS[0].url);
  const [aiAnalysis, setAiAnalysis] = useState<TrackAnalysisResult>(AI_PRESETS[0].analysis);

  // History, practice & notifications
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(INITIAL_HISTORY);
  const [practiceRecords, setPracticeRecords] = useState<PracticeRecord[]>(INITIAL_PRACTICE_RECORDS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Audio playback state
  const [playingTrack, setPlayingTrack] = useState<PlayingTrackMeta | null>(null);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe(setPlayingTrack);
    return () => {
      unsubscribe();
      audioEngine.stop();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleTogglePlay = (track: TrackItem) => {
    audioEngine.toggleTrack({
      id: track.id,
      title: track.title,
      artist: track.artist,
      bpm: track.bpm,
      genre: track.genre,
    });
  };

  const handleDailyCheckIn = () => {
    if (checkedInToday) return;
    setCheckedInToday(true);
    setExp((e) => e + 50);
    setStreakDays((s) => s + 1);
    setPracticeRecords((prev) => [
      {
        id: `p-${Date.now()}`,
        title: '今日節奏模仿與和弦聽力打卡',
        subtitle: '剛剛 ・ 完成每日任務',
        expLabel: '+50 EXP',
        badgeClass: 'bg-accent-mint text-on-accent-mint',
      },
      ...prev,
    ]);
  };

  const handleToggleLike = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId
          ? {
              ...t,
              isLiked: !t.isLiked,
              likes: t.isLiked ? Math.max(0, t.likes - 1) : t.likes + 1,
            }
          : t,
      ),
    );
    setExternalTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, isLiked: !t.isLiked } : t)),
    );
  };

  const handleToggleFollow = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, isFollowing: !t.isFollowing } : t)),
    );
  };

  const handleToggleBookmark = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId
          ? {
              ...t,
              isBookmarked: !t.isBookmarked,
              bookmarksCount: t.isBookmarked
                ? Math.max(0, t.bookmarksCount - 1)
                : t.bookmarksCount + 1,
            }
          : t,
      ),
    );
  };

  const handleAddComment = (trackId: string, text: string) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === trackId
          ? {
              ...t,
              commentsCount: t.commentsCount + 1,
              comments: [
                ...(t.comments ?? []),
                { id: `c-${Date.now()}`, author: `@${userName}`, text, time: '剛剛' },
              ],
            }
          : t,
      ),
    );
  };

  const handleUploadTrack = (payload: {
    title: string;
    genre: string;
    bpm: number;
    license: 'open' | 'stream';
  }) => {
    const newTrack: TrackItem = {
      id: `track-user-${Date.now()}`,
      title: payload.title,
      artist: `@${userName}`,
      genre: payload.genre,
      bpm: payload.bpm,
      coverUrl: STITCH_IMAGES.trackCover1,
      likes: 1,
      commentsCount: 0,
      bookmarksCount: 0,
      license: payload.license,
      isLiked: false,
      isBookmarked: false,
      isFollowing: false,
      isHot: false,
      isNew: true,
      isEdm: payload.genre.includes('EDM') || payload.genre.includes('House'),
      isRookie: true,
      uploadedByMe: true,
      comments: [],
    };
    setTracks((prev) => [newTrack, ...prev]);
    setExp((e) => e + 30);
  };

  const handleShareExternalToCommunity = (ext: TrackItem) => {
    const alreadyExists = tracks.some((t) => t.title === ext.title);
    if (alreadyExists) return;
    setTracks((prev) => [
      {
        ...ext,
        id: `shared-${Date.now()}`,
        isNew: true,
        isHot: false,
        isRookie: true,
        comments: [],
      },
      ...prev,
    ]);
  };

  const handleAnalyzeExternalTrack = (ext: TrackItem) => {
    setAiSongUrl(ext.sourceUrl || `https://open.spotify.com/search/${encodeURIComponent(ext.title)}`);
    setActiveTab('ai-explore');
  };

  const handleAnalysisComplete = (result: TrackAnalysisResult) => {
    setAiAnalysis(result);
    setHistoryItems((prev) => [
      {
        id: `h-${Date.now()}`,
        title: `${result.title} 曲風解析`,
        category: 'AI 探索',
        timeLabel: '剛剛',
        icon: 'auto_awesome',
        iconBgClass:
          'bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container',
        targetTab: 'ai-explore',
      },
      ...prev.filter((h) => h.title !== `${result.title} 曲風解析`).slice(0, 7),
    ]);
  };

  const handleQuizCorrect = (quizTitle: string) => {
    setExp((e) => e + 25);
    setAccuracyRate((r) => Math.min(99, r + 1));
    setPracticeRecords((prev) => [
      {
        id: `p-quiz-${Date.now()}`,
        title: quizTitle.slice(0, 22),
        subtitle: '剛剛 ・ 測驗答對',
        expLabel: '+25 EXP',
        badgeClass: 'bg-accent-mint text-on-accent-mint',
      },
      ...prev,
    ]);
  };

  const handleToggleUnitComplete = (categoryId: string, unitId: string) => {
    setKnowledgeCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== categoryId) return cat;
        let delta = 0;
        const nextUnits = cat.units.map((u) => {
          if (u.id !== unitId) return u;
          delta = u.completed ? -1 : 1;
          return { ...u, completed: !u.completed };
        });
        if (delta > 0) {
          setExp((e) => e + 20);
        }
        return {
          ...cat,
          completedCount: Math.max(0, Math.min(cat.totalCount, cat.completedCount + delta)),
          units: nextUnits,
        };
      }),
    );
  };

  const handleToggleCourseLesson = (courseId: string, lessonId: string) => {
    setCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        const nextLessons = course.lessons.map((l) =>
          l.id === lessonId ? { ...l, completed: !l.completed } : l,
        );
        const doneCount = nextLessons.filter((l) => l.completed).length;
        const nextProgress = Math.round((doneCount / nextLessons.length) * 100);
        const updated = { ...course, lessons: nextLessons, progress: nextProgress };
        if (activeCourseModal?.id === courseId) {
          setActiveCourseModal(updated);
        }
        return updated;
      }),
    );
  };

  const uploadedTracks = tracks.filter((t) => t.uploadedByMe);
  const likedTracks = [
    ...tracks.filter((t) => t.isLiked),
    ...externalTracks.filter((t) => t.isLiked),
  ];

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      streakDays={streakDays}
      avatarUrl={STITCH_IMAGES.avatarUser}
      userName={userName}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      onNotificationClick={(item) => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
        );
        setActiveTab(item.targetTab);
      }}
      playingTrack={playingTrack}
      onStopPlayback={() => audioEngine.stop()}
    >
      {activeTab === 'home' && (
        <HomeView
          checkedInToday={checkedInToday}
          onDailyCheckIn={handleDailyCheckIn}
          streakDays={streakDays}
          courses={courses}
          onOpenCourse={(course) => setActiveCourseModal(course)}
          tracks={tracks}
          onToggleLike={handleToggleLike}
          playingTrack={playingTrack}
          onTogglePlay={handleTogglePlay}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'ai-explore' && (
        <AiExploreView
          songUrl={aiSongUrl}
          onChangeSongUrl={setAiSongUrl}
          analysis={aiAnalysis}
          onAnalysisComplete={handleAnalysisComplete}
          playingTrack={playingTrack}
          onTogglePlay={handleTogglePlay}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'learn' && (
        <LearnView
          accuracyRate={accuracyRate}
          exp={exp}
          badgesCount={badgesCount}
          quiz={quiz}
          onQuizCorrect={handleQuizCorrect}
          onReplaceQuiz={setQuiz}
          knowledgeCategories={knowledgeCategories}
          onToggleUnitComplete={handleToggleUnitComplete}
        />
      )}

      {activeTab === 'community' && (
        <CommunityView
          tracks={tracks}
          externalTracks={externalTracks}
          playingTrack={playingTrack}
          onTogglePlay={handleTogglePlay}
          onToggleLike={handleToggleLike}
          onToggleFollow={handleToggleFollow}
          onToggleBookmark={handleToggleBookmark}
          onAddComment={handleAddComment}
          onUploadTrack={handleUploadTrack}
          onShareExternalToCommunity={handleShareExternalToCommunity}
          onAnalyzeExternalTrack={handleAnalyzeExternalTrack}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          userName={userName}
          onUpdateUserName={setUserName}
          avatarUrl={STITCH_IMAGES.avatarUser}
          exp={exp}
          streakDays={streakDays}
          accuracyRate={accuracyRate}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          uploadedTracks={uploadedTracks}
          likedTracks={likedTracks}
          historyItems={historyItems}
          practiceRecords={practiceRecords}
          playingTrack={playingTrack}
          onTogglePlay={handleTogglePlay}
          onToggleLike={handleToggleLike}
          onClearHistory={() => setHistoryItems([])}
          onNavigate={setActiveTab}
        />
      )}

      {/* Interactive Recommended Course Modal */}
      {activeCourseModal && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 dark:bg-dark-scrim/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setActiveCourseModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl md:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-2xl max-h-[82vh] flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <SafeImage
                  src={activeCourseModal.coverUrl}
                  alt={activeCourseModal.title}
                  fallbackIcon="school"
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {activeCourseModal.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeCourseModal.subtitle} ・ 進度 {activeCourseModal.progress}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourseModal(null)}
                aria-label="關閉課程視窗"
                className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm overflow-y-auto">
              {activeCourseModal.lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {lesson.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        if (!lesson.completed) {
                          setExp((e) => e + 15);
                          if (activeCourseModal.progress >= 90) {
                            setBadgesCount((b) => b + 1);
                          }
                        }
                        handleToggleCourseLesson(activeCourseModal.id, lesson.id);
                      }}
                      className={`shrink-0 px-gutter-sm py-1 rounded-full font-body text-label-sm whitespace-nowrap ${
                        lesson.completed
                          ? 'bg-accent-mint text-on-accent-mint'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      }`}
                    >
                      {lesson.completed ? '已完成' : '完成單元'}
                    </button>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {lesson.summary}
                  </p>
                  {lesson.demoNotes && (
                    <button
                      type="button"
                      onClick={() => audioEngine.playChord(lesson.demoNotes!, true)}
                      className="self-start inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-sm"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        volume_up
                      </span>
                      <span>試聽和弦示範</span>
                    </button>
                  )}
                  {lesson.demoBpm && (
                    <button
                      type="button"
                      onClick={() =>
                        audioEngine.toggleTrack({
                          id: `course-demo-${lesson.id}`,
                          title: lesson.title,
                          artist: 'MUSIC LAB 課程示範',
                          bpm: lesson.demoBpm!,
                          genre: 'House',
                        })
                      }
                      className="self-start inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-sm"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        play_arrow
                      </span>
                      <span>試聽 {lesson.demoBpm} BPM 鼓點</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
