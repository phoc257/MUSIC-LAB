import { ChangeEvent, useRef, useState } from 'react';
import { AI_PRESETS, STITCH_IMAGES } from '../data/initialData';
import { TabId, TrackAnalysisResult, TrackItem } from '../types/music';
import { PlayingTrackMeta } from '../utils/audioEngine';
import { SafeImage } from '../components/SafeImage';

interface AiExploreViewProps {
  songUrl: string;
  onChangeSongUrl: (url: string) => void;
  analysis: TrackAnalysisResult;
  onAnalysisComplete: (result: TrackAnalysisResult) => void;
  playingTrack: PlayingTrackMeta | null;
  onTogglePlay: (track: TrackItem) => void;
  onNavigate: (tab: TabId) => void;
}

export function AiExploreView({
  songUrl,
  onChangeSongUrl,
  analysis,
  onAnalysisComplete,
  playingTrack,
  onTogglePlay,
  onNavigate,
}: AiExploreViewProps) {
  const [selectedPreset, setSelectedPreset] = useState<'house' | 'synth' | 'lofi' | null>('house');
  const [uploadedAudio, setUploadedAudio] = useState<{
    name: string;
    mimeType: string;
    base64: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectPreset = (presetId: 'house' | 'synth' | 'lofi') => {
    const found = AI_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPreset(presetId);
    setUploadedAudio(null);
    setErrorMsg(null);
    onChangeSongUrl(found.url);
    onAnalysisComplete(found.analysis);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('音檔大小請小於 15MB。');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = typeof reader.result === 'string' ? reader.result : '';
      const base64 = resultStr.split(',')[1] || '';
      setUploadedAudio({
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
        base64,
      });
      setSelectedPreset(null);
      setErrorMsg(null);
      onChangeSongUrl(`local-audio://${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: uploadedAudio ? undefined : songUrl.trim(),
          title: uploadedAudio ? uploadedAudio.name : undefined,
          audioBase64: uploadedAudio?.base64,
          audioMimeType: uploadedAudio?.mimeType,
          audioFileName: uploadedAudio?.name,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '曲風分析失敗，請稍後再試。');
      }
      onAnalysisComplete(data as TrackAnalysisResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '分析過程發生錯誤。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-section items-start">
      {/* Left Column: Input + Similar Tracks */}
      <div className="lg:col-span-5 flex flex-col gap-section">
        {/* Section 1: 上傳音樂或貼上連結 */}
        <section aria-labelledby="ai-input-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="ai-input-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            AI 曲風辨識與編曲解析
          </h2>

          <article className="rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm flex flex-col gap-gutter-md">
            <SafeImage
              src={STITCH_IMAGES.aiExploreWave}
              alt="夢幻粉彩音波與水晶稜鏡插畫"
              fallbackIcon="graphic_eq"
              className="w-full h-28 md:h-36 rounded-lg object-cover"
            />
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="song-link-input"
                className="font-body text-label-lg text-light-on-tertiary-container dark:text-dark-on-tertiary-container"
              >
                貼上歌曲連結或選擇範例曲目
              </label>
              <input
                id="song-link-input"
                type="url"
                value={songUrl}
                onChange={(e) => {
                  onChangeSongUrl(e.target.value);
                  setSelectedPreset(null);
                  setUploadedAudio(null);
                }}
                placeholder="https://soundcloud.com/..."
                className="w-full rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            {/* Quick Sample Presets */}
            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-xs">
              {AI_PRESETS.map((preset) => {
                const isSelected = selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`shrink-0 px-gutter-sm py-1.5 rounded-full font-body text-label-sm whitespace-nowrap transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {uploadedAudio && (
              <div className="rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low px-gutter-sm py-2 flex items-center justify-between gap-2 text-light-on-surface dark:text-dark-on-surface">
                <span className="font-body text-body-sm truncate">已選擇音檔：{uploadedAudio.name}</span>
                <button
                  type="button"
                  onClick={() => setUploadedAudio(null)}
                  className="font-body text-label-sm text-light-secondary dark:text-dark-secondary shrink-0"
                >
                  移除
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] py-2.5 px-gutter-md rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  upload_file
                </span>
                <span className="font-body text-label-lg">上傳音檔</span>
              </button>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] py-2.5 px-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 active:scale-95 disabled:opacity-60 transition-transform duration-state-change whitespace-nowrap"
              >
                <span
                  className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  {loading ? 'progress_activity' : 'auto_awesome'}
                </span>
                <span className="font-body text-label-lg">
                  {loading ? 'AI 解析中...' : '分析曲風'}
                </span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container p-gutter-sm font-body text-body-sm"
              >
                {errorMsg}
              </div>
            )}
          </article>
        </section>

        {/* Section 4: 相似曲風與推薦歌曲 */}
        <section aria-labelledby="similar-tracks-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="similar-tracks-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              相似曲風與推薦歌曲
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {analysis.similarGenre}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {analysis.similarTracks.map((st, idx) => {
              const synthTrack: TrackItem = {
                id: `similar-${st.title}`,
                title: st.title,
                artist: st.genre,
                genre: st.genre,
                bpm: st.bpm,
                coverUrl: idx % 2 === 0 ? STITCH_IMAGES.trackCover1 : STITCH_IMAGES.trackCover2,
                likes: 0,
                commentsCount: 0,
                bookmarksCount: 0,
                license: 'stream',
              };
              const isPlaying = playingTrack?.id === synthTrack.id;
              return (
                <article
                  key={synthTrack.id}
                  className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeImage
                      src={synthTrack.coverUrl}
                      alt={`${st.title}封面`}
                      fallbackIcon="music_note"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {st.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                        {st.genre} ・ {st.bpm} BPM
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePlay(synthTrack)}
                    aria-label={`${isPlaying ? '暫停' : '試聽'} ${st.title}`}
                    className={`shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors duration-state-change ${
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
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Column: Analysis Report + Recommended Course */}
      <div className="lg:col-span-7 flex flex-col gap-section">
        {/* Section 2: AI 分析報告 */}
        <section aria-labelledby="ai-report-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="ai-report-heading"
              className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              分析結果 ・ {analysis.title}
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-accent-sun text-on-accent-sun font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap">
              {analysis.bpm}
            </span>
          </div>

          <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm opacity-80">主要曲風</span>
                <span className="font-body text-label-lg text-balance">{analysis.genre}</span>
              </div>
              <div className="rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm opacity-80">融合風格與情緒</span>
                <span className="font-body text-label-lg text-balance">{analysis.mood}</span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                樂器組成
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {analysis.instruments.map((inst) => (
                  <span
                    key={inst}
                    className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-sm"
                  >
                    {inst}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                編曲與節奏特色
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {analysis.notes}
              </p>
            </div>
          </article>
        </section>

        {/* Section 3: 延伸學習推薦課程 */}
        <section aria-labelledby="ai-recommend-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="ai-recommend-heading"
            className="font-body text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            AI 為你推薦延伸課程
          </h2>

          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-left rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform duration-state-change flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              <SafeImage
                src={STITCH_IMAGES.courseDrumCover}
                alt="推薦課程封面"
                fallbackIcon="school"
                className="w-16 h-16 rounded-lg object-cover shrink-0"
              />
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                  {analysis.courseTag}
                </span>
                <h3 className="font-body text-title-md text-light-on-secondary-container dark:text-dark-on-secondary-container truncate">
                  {analysis.courseTitle}
                </h3>
                <p className="font-body text-body-sm text-light-on-secondary-container dark:text-dark-on-secondary-container opacity-85">
                  {analysis.courseDuration}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-2xl shrink-0" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}
