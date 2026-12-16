import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { STITCH_IMAGES } from '../data/initialData';
import { TrackItem } from '../types/music';
import { downloadTrackStemWav, PlayingTrackMeta } from '../utils/audioEngine';
import { SafeImage } from '../components/SafeImage';

interface CommunityViewProps {
  tracks: TrackItem[];
  externalTracks: TrackItem[];
  playingTrack: PlayingTrackMeta | null;
  onTogglePlay: (track: TrackItem) => void;
  onToggleLike: (trackId: string) => void;
  onToggleFollow: (trackId: string) => void;
  onToggleBookmark: (trackId: string) => void;
  onAddComment: (trackId: string, text: string) => void;
  onUploadTrack: (payload: {
    title: string;
    genre: string;
    bpm: number;
    license: 'open' | 'stream';
  }) => void;
  onShareExternalToCommunity: (extTrack: TrackItem) => void;
  onAnalyzeExternalTrack: (extTrack: TrackItem) => void;
}

type LeaderboardFilter = 'hot' | 'new' | 'bookmarks' | 'edm' | 'rookie';

const FILTER_TABS: Array<{ id: LeaderboardFilter; label: string }> = [
  { id: 'hot', label: '本週熱門' },
  { id: 'new', label: '最新上傳' },
  { id: 'bookmarks', label: '最多收藏' },
  { id: 'edm', label: 'EDM 榜' },
  { id: 'rookie', label: '新手人氣榜' },
];

export function CommunityView({
  tracks,
  externalTracks,
  playingTrack,
  onTogglePlay,
  onToggleLike,
  onToggleFollow,
  onToggleBookmark,
  onAddComment,
  onUploadTrack,
  onShareExternalToCommunity,
  onAnalyzeExternalTrack,
}: CommunityViewProps) {
  const [segment, setSegment] = useState<'community' | 'upload'>('community');
  const [filter, setFilter] = useState<LeaderboardFilter>('hot');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformConnected, setPlatformConnected] = useState({
    YouTube: true,
    Spotify: true,
    SoundCloud: false,
  });

  // Comments drawer
  const [commentTrackId, setCommentTrackId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  // Upload form
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadGenre, setUploadGenre] = useState('EDM / House');
  const [uploadBpm, setUploadBpm] = useState(124);
  const [uploadLicense, setUploadLicense] = useState<'stream' | 'open'>('stream');
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const audioUploadRef = useRef<HTMLInputElement | null>(null);

  const activeCommentTrack = tracks.find((t) => t.id === commentTrackId) ?? null;

  const filteredLeaderboard = [...tracks]
    .filter((t) => {
      if (filter === 'hot') return t.isHot || t.likes > 100;
      if (filter === 'new') return t.isNew || t.uploadedByMe;
      if (filter === 'edm') return t.isEdm || t.genre.toLowerCase().includes('house') || t.genre.toLowerCase().includes('edm');
      if (filter === 'rookie') return t.isRookie || t.uploadedByMe;
      return true;
    })
    .sort((a, b) => {
      if (filter === 'bookmarks') return b.bookmarksCount - a.bookmarksCount;
      if (filter === 'new') return (b.uploadedByMe ? 1 : 0) - (a.uploadedByMe ? 1 : 0);
      return b.likes - a.likes;
    });

  const filteredExternal = externalTracks.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.artist.toLowerCase().includes(q) ||
      item.genre.toLowerCase().includes(q) ||
      (item.sourceUrl ?? '').toLowerCase().includes(q)
    );
  });

  const handleSubmitUpload = (e: FormEvent) => {
    e.preventDefault();
    const title = uploadTitle.trim();
    if (!title) {
      setUploadNotice('請輸入作品名稱再發布。');
      return;
    }
    onUploadTrack({
      title,
      genre: uploadGenre,
      bpm: Number(uploadBpm) || 124,
      license: uploadLicense,
    });
    setUploadTitle('');
    setUploadFileName(null);
    setUploadNotice(`已成功發布「${title}」到社群排行榜與個人作品庫！`);
    setSegment('community');
    setFilter('new');
  };

  const handleUploadFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFileName(file.name);
      if (!uploadTitle.trim()) {
        setUploadTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    }
  };

  const handleSubmitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!activeCommentTrack || !commentInput.trim()) return;
    onAddComment(activeCommentTrack.id, commentInput.trim());
    setCommentInput('');
  };

  return (
    <div className="flex flex-col gap-section">
      {/* Top Segmented Switcher: 編曲社群 vs 上傳作品 */}
      <div
        role="tablist"
        aria-label="社群與上傳切換"
        className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container max-w-md w-full mx-auto lg:mx-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'community'}
          onClick={() => setSegment('community')}
          className={`min-h-[44px] py-gutter-sm px-gutter-md rounded-full font-body text-label-lg transition-colors duration-state-change whitespace-nowrap ${
            segment === 'community'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          編曲社群
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'upload'}
          onClick={() => {
            setUploadNotice(null);
            setSegment('upload');
          }}
          className={`min-h-[44px] py-gutter-sm px-gutter-md rounded-full font-body text-label-lg transition-colors duration-state-change whitespace-nowrap ${
            segment === 'upload'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
          }`}
        >
          上傳作品
        </button>
      </div>

      {uploadNotice && (
        <div
          role="status"
          className="rounded-xl bg-accent-mint text-on-accent-mint px-gutter-md py-gutter-sm font-body text-body-sm flex items-center justify-between gap-2"
        >
          <span>{uploadNotice}</span>
          <button
            type="button"
            onClick={() => setUploadNotice(null)}
            className="font-body text-label-sm underline"
          >
            關閉
          </button>
        </div>
      )}

      {segment === 'community' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-section items-start">
          {/* 編曲交流排行榜 */}
          <section
            aria-labelledby="charts-heading"
            className="lg:col-span-7 flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between">
              <h2
                id="charts-heading"
                className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                編曲交流排行榜
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                依授權開放下載
              </span>
            </div>

            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-xs">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`shrink-0 px-gutter-md py-1.5 min-h-[36px] rounded-full font-body text-label-sm whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {filteredLeaderboard.map((track, idx) => {
                const isPlaying = playingTrack?.id === track.id;
                const rank = idx + 1;
                return (
                  <article
                    key={track.id}
                    className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-headline text-title-md tabular-nums shrink-0 ${
                            rank === 1
                              ? 'bg-accent-sun text-on-accent-sun'
                              : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          }`}
                        >
                          {rank}
                        </span>
                        <SafeImage
                          src={track.coverUrl}
                          alt={`${track.title}封面`}
                          fallbackIcon="album"
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {track.title}
                          </h3>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {track.artist} ・ {track.genre}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFollow(track.id)}
                        className={`shrink-0 px-gutter-sm py-gutter-xs min-h-[36px] rounded-full font-body text-label-sm whitespace-nowrap transition-colors ${
                          track.isFollowing
                            ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        }`}
                      >
                        {track.isFollowing ? '追蹤中' : '+ 追蹤'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="flex items-center gap-gutter-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        <button
                          type="button"
                          onClick={() => onToggleLike(track.id)}
                          aria-label={`喜歡 ${track.title}`}
                          className="inline-flex items-center gap-gutter-xs font-body text-label-sm hover:text-light-secondary"
                        >
                          <span
                            className={`material-symbols-outlined text-base ${
                              track.isLiked ? 'text-light-secondary dark:text-dark-secondary' : ''
                            }`}
                            style={{ fontVariationSettings: track.isLiked ? "'FILL' 1" : "'FILL' 0" }}
                            aria-hidden="true"
                          >
                            favorite
                          </span>
                          <span>{track.likes}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCommentTrackId(track.id)}
                          aria-label={`查看 ${track.title} 留言`}
                          className="inline-flex items-center gap-gutter-xs font-body text-label-sm hover:text-light-primary"
                        >
                          <span className="material-symbols-outlined text-base" aria-hidden="true">
                            chat_bubble
                          </span>
                          <span>{track.commentsCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(track.id)}
                          aria-label={`收藏 ${track.title}`}
                          className="inline-flex items-center gap-gutter-xs font-body text-label-sm hover:text-light-primary"
                        >
                          <span
                            className={`material-symbols-outlined text-base ${
                              track.isBookmarked ? 'text-light-primary dark:text-dark-primary' : ''
                            }`}
                            style={{
                              fontVariationSettings: track.isBookmarked ? "'FILL' 1" : "'FILL' 0",
                            }}
                            aria-hidden="true"
                          >
                            bookmark
                          </span>
                          <span>{track.bookmarksCount}</span>
                        </button>
                      </div>
                      <div className="flex items-center gap-gutter-xs shrink-0">
                        {track.license === 'open' ? (
                          <button
                            type="button"
                            onClick={() => void downloadTrackStemWav(track.title, track.bpm)}
                            aria-label={`下載${track.title}授權音檔`}
                            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-accent-mint text-on-accent-mint hover:opacity-90 transition-opacity duration-state-change"
                          >
                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                              download
                            </span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm whitespace-nowrap">
                            <span className="material-symbols-outlined text-sm" aria-hidden="true">
                              lock
                            </span>
                            僅供試聽
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onTogglePlay(track)}
                          aria-label={`${isPlaying ? '暫停' : '試聽'}${track.title}`}
                          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity duration-state-change"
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
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 外部音樂平台探索 */}
          <section
            aria-labelledby="platforms-heading"
            className="lg:col-span-5 flex flex-col gap-gutter-sm"
          >
            <h2
              id="platforms-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              外部音樂平台探索
            </h2>

            <div className="relative">
              <span
                className="material-symbols-outlined text-xl text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜尋歌曲、音樂人或貼上平台連結..."
                aria-label="搜尋外部平台歌曲"
                className="w-full rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant pl-11 pr-gutter-md py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
              <button
                type="button"
                onClick={() =>
                  setPlatformConnected((p) => ({ ...p, YouTube: !p.YouTube }))
                }
                className="rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-xs text-center hover:opacity-90"
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  play_circle
                </span>
                <span className="font-body text-label-lg">YouTube</span>
                <span className="font-body text-label-sm opacity-80">
                  {platformConnected.YouTube ? '已連結' : '點擊連結'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPlatformConnected((p) => ({ ...p, Spotify: !p.Spotify }))
                }
                className="rounded-xl bg-accent-mint text-on-accent-mint p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-xs text-center hover:opacity-90"
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  graphic_eq
                </span>
                <span className="font-body text-label-lg">Spotify</span>
                <span className="font-body text-label-sm opacity-80">
                  {platformConnected.Spotify ? '已連結' : '點擊連結'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPlatformConnected((p) => ({ ...p, SoundCloud: !p.SoundCloud }))
                }
                className="rounded-xl bg-accent-peach text-on-accent-peach p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center gap-gutter-xs text-center hover:opacity-90"
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  cloud
                </span>
                <span className="font-body text-label-lg">SoundCloud</span>
                <span className="font-body text-label-sm opacity-80">
                  {platformConnected.SoundCloud ? '已連結' : '點擊連結'}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {filteredExternal.map((ext) => {
                const isPlaying = playingTrack?.id === ext.id;
                return (
                  <article
                    key={ext.id}
                    className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <SafeImage
                          src={ext.coverUrl}
                          alt={`${ext.title}封面`}
                          fallbackIcon="album"
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <span className="self-start px-gutter-sm py-0.5 rounded-full bg-accent-mint text-on-accent-mint font-body text-label-sm whitespace-nowrap">
                            {ext.platform}
                          </span>
                          <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {ext.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                            {ext.artist} ・ {ext.bpm} BPM
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTogglePlay(ext)}
                        aria-label={`${isPlaying ? '暫停' : '播放'} ${ext.title}`}
                        className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity duration-state-change"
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

                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onToggleLike(ext.id)}
                          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap ${
                            ext.isLiked
                              ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-secondary dark:text-dark-secondary'
                              : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-base"
                            style={{ fontVariationSettings: ext.isLiked ? "'FILL' 1" : "'FILL' 0" }}
                            aria-hidden="true"
                          >
                            favorite
                          </span>
                          {ext.isLiked ? '已收藏' : '收藏'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onShareExternalToCommunity(ext);
                            setUploadNotice(`已將「${ext.title}」分享至編曲社群！`);
                          }}
                          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm hover:text-light-primary whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-base" aria-hidden="true">
                            share
                          </span>
                          分享到社群
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAnalyzeExternalTrack(ext)}
                        className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-body text-label-sm hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        <span
                          className="material-symbols-outlined text-base"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          auto_awesome
                        </span>
                        <span>AI 分析</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Panel 2: 上傳作品 */
        <section
          aria-labelledby="upload-form-heading"
          className="flex flex-col gap-gutter-sm max-w-xl mx-auto w-full"
        >
          <h2
            id="upload-form-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            分享你的編曲作品
          </h2>

          <form
            onSubmit={handleSubmitUpload}
            className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md"
          >
            <SafeImage
              src={STITCH_IMAGES.communityStage}
              alt="夢幻粉彩黑膠唱片與耳機舞台插畫"
              fallbackIcon="album"
              className="w-full h-28 md:h-36 rounded-lg object-cover"
            />

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="upload-track-name"
                className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                作品名稱
              </label>
              <input
                id="upload-track-name"
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="例如：棉花糖的午後節拍"
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="upload-genre"
                  className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  曲風標籤
                </label>
                <select
                  id="upload-genre"
                  value={uploadGenre}
                  onChange={(e) => setUploadGenre(e.target.value)}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option>EDM / House</option>
                  <option>Pop 流行</option>
                  <option>Hip-hop</option>
                  <option>Lo-Fi Chill</option>
                </select>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="upload-bpm"
                  className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  速度 BPM
                </label>
                <input
                  id="upload-bpm"
                  type="number"
                  min={60}
                  max={200}
                  value={uploadBpm}
                  onChange={(e) => setUploadBpm(Number(e.target.value))}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                下載授權設定
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setUploadLicense('stream')}
                  className={`min-h-[44px] py-2 px-gutter-sm rounded-full font-body text-label-sm border whitespace-nowrap ${
                    uploadLicense === 'stream'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  僅供社群試聽
                </button>
                <button
                  type="button"
                  onClick={() => setUploadLicense('open')}
                  className={`min-h-[44px] py-2 px-gutter-sm rounded-full font-body text-label-sm border whitespace-nowrap ${
                    uploadLicense === 'open'
                      ? 'bg-accent-mint text-on-accent-mint border-success'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  開放授權下載
                </button>
              </div>
            </div>

            <input
              ref={audioUploadRef}
              type="file"
              accept="audio/*"
              onChange={handleUploadFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => audioUploadRef.current?.click()}
              className="w-full py-2.5 px-gutter-md rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-dashed border-light-outline dark:border-dark-outline font-body text-body-sm hover:bg-light-primary-container/50"
            >
              {uploadFileName ? `已選取音檔：${uploadFileName}` : '選擇本地音檔（可選填，支援 MP3 / WAV）'}
            </button>

            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-xs py-3 px-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 active:scale-95 transition-transform duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                cloud_upload
              </span>
              <span className="font-body text-label-lg">發布編曲作品</span>
            </button>
          </form>
        </section>
      )}

      {/* Comments Drawer */}
      {activeCommentTrack && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 dark:bg-dark-scrim/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setCommentTrackId(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl md:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-2xl max-h-[75vh] flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
                {activeCommentTrack.title} ・ 留言交流
              </h3>
              <button
                type="button"
                onClick={() => setCommentTrackId(null)}
                aria-label="關閉留言"
                className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm overflow-y-auto flex-1">
              {(activeCommentTrack.comments ?? []).length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-4 text-center">
                  目前還沒有留言，留下你的第一句編曲心得吧！
                </p>
              ) : (
                activeCommentTrack.comments?.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-sm flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between text-label-sm">
                      <span className="text-light-primary dark:text-dark-primary">{c.author}</span>
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {c.time}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                      {c.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="寫下你對這首編曲的想法..."
                className="flex-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm"
              />
              <button
                type="submit"
                className="px-gutter-md min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg whitespace-nowrap"
              >
                送出
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
