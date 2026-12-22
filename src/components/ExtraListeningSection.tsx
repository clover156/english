import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Headphones,
  Play,
  Radio,
} from 'lucide-react';
import { LanguageMode, LessonDay } from '../types/curriculum';
import {
  loadCompletedStoryEpisodes,
  markStoryEpisodeCompleted,
  STORY_SEASONS,
  StoryEpisode,
  StorySeason,
} from '../data/storySeries';
import { StoryEpisodeModal } from './StoryEpisodeModal';
import {
  buildHandsFreePlaylistFromLesson,
  HandsFreeReflexModal,
} from './HandsFreeReflexModal';

interface ExtraListeningSectionProps {
  activeLesson?: LessonDay | null;
  languageMode: LanguageMode;
  onCompleteAudioActivity?: (activityId: string) => void;
  compact?: boolean;
}

export const ExtraListeningSection: React.FC<ExtraListeningSectionProps> = ({
  activeLesson,
  languageMode,
  onCompleteAudioActivity,
  compact = false,
}) => {
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(STORY_SEASONS[0].id);
  const [completedEpisodes, setCompletedEpisodes] = useState<string[]>(() =>
    loadCompletedStoryEpisodes()
  );
  const [openStory, setOpenStory] = useState<{
    season: StorySeason;
    episode: StoryEpisode;
  } | null>(null);
  const [openHandsFree, setOpenHandsFree] = useState(false);

  const selectedSeason = useMemo(
    () => STORY_SEASONS.find((s) => s.id === selectedSeasonId) || STORY_SEASONS[0],
    [selectedSeasonId]
  );

  // Pick the first unlistened episode in the selected season (or Episode 1)
  const nextEpisode = useMemo(() => {
    return (
      selectedSeason.episodes.find((ep) => !completedEpisodes.includes(ep.id)) ||
      selectedSeason.episodes[0]
    );
  }, [selectedSeason, completedEpisodes]);

  const completedInSeason = selectedSeason.episodes.filter((ep) =>
    completedEpisodes.includes(ep.id)
  ).length;

  const handsFreePlaylist = useMemo(() => {
    if (!activeLesson) return [];
    return buildHandsFreePlaylistFromLesson(activeLesson);
  }, [activeLesson]);

  const handleEpisodeComplete = (episodeId: string) => {
    const next = markStoryEpisodeCompleted(episodeId);
    setCompletedEpisodes(next);
    onCompleteAudioActivity?.(`story-${episodeId}`);
  };

  const handleHandsFreeComplete = () => {
    if (activeLesson) {
      onCompleteAudioActivity?.(`handsfree-${activeLesson.id}`);
    }
  };

  return (
    <>
      <section
        className={`bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl ${
          compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
        } space-y-5`}
      >
        {/* Section Header */}
        <div className="flex items-center gap-2.5">
          <Headphones className="w-5 h-5 text-[#00897B] dark:text-emerald-400 shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-white tracking-tight">
            {languageMode === 'en'
              ? 'Story Listening & Hands-Free'
              : 'Nghe truyện & Rảnh tay'}
          </h2>
        </div>

        {/* Two Clean Side-by-Side Audio Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Card 1: Serialized Story Listening (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-4">
              {/* Season Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                  {STORY_SEASONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSeasonId(s.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        selectedSeason.id === s.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {languageMode === 'en' ? s.titleEn : s.titleVi}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {completedInSeason}/{selectedSeason.episodes.length}{' '}
                  {languageMode === 'en' ? 'heard' : 'tập đã nghe'}
                </span>
              </div>

              {/* Season Feature Row */}
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-full sm:w-32 h-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-800">
                  <img
                    src={nextEpisode.coverSrc}
                    alt={selectedSeason.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#00897B] dark:text-emerald-400">
                      {selectedSeason.castLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {languageMode === 'en'
                        ? selectedSeason.audienceTagEn
                        : selectedSeason.audienceTagVi}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{selectedSeason.cefrRange}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {languageMode === 'en'
                      ? `Ep ${nextEpisode.episodeNumber}: ${nextEpisode.titleEn}`
                      : `Tập ${nextEpisode.episodeNumber}: ${nextEpisode.titleVi}`}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {languageMode === 'en' ? nextEpisode.settingEn : nextEpisode.settingVi}
                  </p>
                </div>
              </div>

              {/* Episode Quick Picker Row */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {selectedSeason.episodes.map((ep) => {
                  const done = completedEpisodes.includes(ep.id);
                  const isNext = ep.id === nextEpisode.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => setOpenStory({ season: selectedSeason, episode: ep })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                        done
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#A7F3D0] dark:border-emerald-800 text-[#047857] dark:text-emerald-300'
                          : isNext
                            ? 'bg-white dark:bg-slate-900 border-[#00897B] text-[#00897B] dark:text-emerald-400'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {done && <Check className="w-3 h-3 shrink-0" />}
                      <span className="font-mono tabular-nums">
                        {languageMode === 'en' ? `Ep ${ep.episodeNumber}` : `Tập ${ep.episodeNumber}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {nextEpisode.durationLabel} · 2 {languageMode === 'en' ? 'questions' : 'câu'}
              </span>
              <button
                type="button"
                onClick={() => setOpenStory({ season: selectedSeason, episode: nextEpisode })}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#00897B] hover:bg-[#00796B] text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {languageMode === 'en'
                    ? `Listen Ep ${nextEpisode.episodeNumber}`
                    : `Nghe Tập ${nextEpisode.episodeNumber}`}
                </span>
              </button>
            </div>
          </div>

          {/* Card 2: Standalone Hands-Free Reflex Podcast Mode (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#FAFAFB] dark:bg-slate-950/50 overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Radio className="w-4 h-4 text-[#00897B]" />
                  <span>
                    {languageMode === 'en'
                      ? 'Hands-Free Reflex Mode'
                      : 'Chế độ Rảnh tay · Podcast phản xạ'}
                  </span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {handsFreePlaylist.length > 0
                    ? `${handsFreePlaylist.length} ${languageMode === 'en' ? 'prompts' : 'câu'}`
                    : '5s pause'}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {languageMode === 'en'
                  ? 'Listen → 5s Think → Model Answer'
                  : 'Nghe → Dừng 5s tự nói → Nghe mẫu'}
              </h3>

              {activeLesson && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-[#00897B] shrink-0" />
                  <span className="truncate">
                    {languageMode === 'en'
                      ? `W${activeLesson.weekNumber}D${activeLesson.dayNumber}: ${activeLesson.title.en}`
                      : `T${activeLesson.weekNumber}·N${activeLesson.dayNumber}: ${activeLesson.title.vi}`}
                  </span>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {languageMode === 'en' ? 'No mic · No grading' : 'Không mic · Không chấm'}
              </span>
              <button
                type="button"
                disabled={handsFreePlaylist.length === 0}
                onClick={() => setOpenHandsFree(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{languageMode === 'en' ? 'Launch Hands-Free' : 'Bật Rảnh tay'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {openStory && (
        <StoryEpisodeModal
          season={openStory.season}
          episode={openStory.episode}
          languageMode={languageMode}
          isCompleted={completedEpisodes.includes(openStory.episode.id)}
          onClose={() => setOpenStory(null)}
          onCompleteEpisode={handleEpisodeComplete}
          onSelectEpisode={(ep) => setOpenStory({ season: openStory.season, episode: ep })}
        />
      )}

      {openHandsFree && activeLesson && handsFreePlaylist.length > 0 && (
        <HandsFreeReflexModal
          items={handsFreePlaylist}
          sourceLabel={
            languageMode === 'en'
              ? `Week ${activeLesson.weekNumber} · Day ${activeLesson.dayNumber}`
              : `Tuần ${activeLesson.weekNumber} · Ngày ${activeLesson.dayNumber}`
          }
          languageMode={languageMode}
          onClose={() => setOpenHandsFree(false)}
          onCompleteSession={handleHandsFreeComplete}
        />
      )}
    </>
  );
};
