import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, TrendingUp, Clock, Calendar, Settings, User, Target } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SongCard from '@/components/cards/SongCard';
import PlaylistCard from '@/components/cards/PlaylistCard';
import HeadlinerSection from '@/components/sections/HeadlinerSection';
import SpotlightSection from '@/components/sections/SpotlightSection';
import MixSuggestionSection from '@/components/sections/MixSuggestionSection';
import { useTranslation } from '@/components/TranslationProvider';


export default function Home() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [aiDailyPlaylist, setAiDailyPlaylist] = useState(null);
  const [loadingDailyPlaylist, setLoadingDailyPlaylist] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: songs = [], isLoading: songsLoading } = useQuery({
    queryKey: ['songs'],
    queryFn: () => base44.entities.Song.list('-created_date', 20)
  });

  const { data: playlists = [], isLoading: playlistsLoading } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => base44.entities.Playlist.list('-created_date', 10)
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['progress'],
    queryFn: () => base44.entities.UserProgress.filter({ created_by: user?.email }, '-last_played', 10),
    enabled: !!user
  });

  const { data: completions = [] } = useQuery({
    queryKey: ['completions'],
    queryFn: () => base44.entities.ExerciseCompletion.filter({ created_by: user?.email }),
    enabled: !!user
  });

  // Generate AI-powered daily playlist
  useEffect(() => {
    const generateDailyPlaylist = async () => {
      if (!user || !songs.length || !playlists.length || aiDailyPlaylist) return;
      
      setLoadingDailyPlaylist(true);
      try {
        const userStats = {
          totalSongsPlayed: progress.length,
          favorites: progress.filter(p => p.favorite).map(p => {
            const song = songs.find(s => s.id === p.song_id);
            return song ? { title: song.title, artist: song.artist, language: song.language, difficulty: song.difficulty, genre: song.genre } : null;
          }).filter(Boolean),
          recentlyPlayed: progress.filter(p => p.last_played).slice(0, 5).map(p => {
            const song = songs.find(s => s.id === p.song_id);
            return song ? { title: song.title, language: song.language, difficulty: song.difficulty } : null;
          }).filter(Boolean),
          exerciseAccuracy: completions.length > 0 ? (completions.filter(c => c.is_correct).length / completions.length * 100).toFixed(0) : 0,
          totalPoints: completions.reduce((sum, c) => sum + (c.points_earned || 0), 0)
        };

        const availablePlaylists = playlists.map(p => ({
          id: p.id,
          name: p.name,
          description: p.description,
          language: p.language,
          difficulty: p.difficulty
        }));

        const aiResponse = await base44.integrations.Core.InvokeLLM({
          prompt: `You are a personalized music learning assistant. Based on the user's learning behavior and preferences, recommend the BEST playlist for today.

User Stats:
- Total songs played: ${userStats.totalSongsPlayed}
- Exercise accuracy: ${userStats.exerciseAccuracy}%
- Total points earned: ${userStats.totalPoints}
- Favorite songs: ${JSON.stringify(userStats.favorites)}
- Recently played: ${JSON.stringify(userStats.recentlyPlayed)}

Available Playlists:
${JSON.stringify(availablePlaylists, null, 2)}

Based on the user's listening patterns, language preferences, current skill level, and engagement, recommend ONE playlist that would be most beneficial for their learning journey TODAY. Consider:
1. What languages they're focusing on
2. Their difficulty level progression
3. Musical preferences (genres they enjoy)
4. Areas where they need more practice

Return the playlist ID and a personalized reason (2-3 sentences) why this playlist is perfect for them today.`,
          response_json_schema: {
            type: "object",
            properties: {
              playlist_id: { type: "string" },
              reason: { type: "string" }
            }
          }
        });

        const recommendedPlaylist = playlists.find(p => p.id === aiResponse.playlist_id);
        if (recommendedPlaylist) {
          setAiDailyPlaylist({
            ...recommendedPlaylist,
            aiReason: aiResponse.reason
          });
        }
      } catch (error) {
        console.error('Failed to generate AI playlist:', error);
      } finally {
        setLoadingDailyPlaylist(false);
      }
    };

    generateDailyPlaylist();
  }, [user, songs, playlists, progress, completions, aiDailyPlaylist]);

  const featuredPlaylists = playlists.filter(p => p.is_featured);
  const recentlyPlayed = progress
    .filter(p => p.last_played)
    .map(p => songs.find(s => s.id === p.song_id))
    .filter(Boolean)
    .slice(0, 6);

  // Headliner - Pick a trending song
  const headlinerSong = songs.find(s => s.language === 'german' && s.difficulty === 'intermediate') || songs[0];

  // Spotlight - Recent additions
  const spotlightSongs = songs.slice(0, 6);

  // Mix suggestions based on user preferences
  const mixSuggestions = [
    { 
      title: 'German Pop Essentials', 
      description: 'Master German with catchy pop hits',
      language: 'German 🇩🇪',
      difficulty: 'Mixed Levels',
      songs: songs.filter(s => s.language === 'german' && s.genre === 'pop').slice(0, 20)
    },
    { 
      title: 'English Rock Vocabulary', 
      description: 'Expand your English through powerful rock anthems',
      language: 'English 🇬🇧',
      difficulty: 'Intermediate-Advanced',
      songs: songs.filter(s => s.language === 'english' && s.genre === 'rock').slice(0, 20)
    },
    { 
      title: 'Beginner\'s Journey', 
      description: 'Start your language learning adventure',
      language: 'Mixed',
      difficulty: 'Beginner',
      songs: songs.filter(s => s.difficulty === 'beginner').slice(0, 20)
    }
  ];

  // Use AI-generated playlist or fallback
  const dailyPlaylist = aiDailyPlaylist || playlists[0];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 18) return t('goodAfternoon');
    return t('goodEvening');
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 via-transparent to-teal-600/10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        
        <div className="relative px-6 pt-8 pb-12 lg:px-12 lg:pt-12 lg:pb-16">
          <div className="flex items-start justify-between mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2">
                {greeting()}{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}
              </h1>
              <p className="text-zinc-400 text-lg">
                {t('learnThroughMusic')}
              </p>
            </motion.div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-zinc-400 hover:text-white"
                onClick={() => window.location.href = createPageUrl('LearningPath')}
              >
                <Target className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-zinc-400 hover:text-white"
                onClick={() => window.location.href = createPageUrl('Profile')}
              >
                <User className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-zinc-400 hover:text-white"
                onClick={() => window.location.href = createPageUrl('Settings')}
              >
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Quick Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-wrap gap-3 mt-8"
          >
            <Link to={createPageUrl('Explore') + '?language=german'}>
              <Button className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-full px-6">
                <span className="mr-2">🇩🇪</span> {t('germanSongs')}
              </Button>
            </Link>
            <Link to={createPageUrl('Explore') + '?language=english'}>
              <Button className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-full px-6">
                <span className="mr-2">🇬🇧</span> {t('englishSongs')}
              </Button>
            </Link>
            <Link to={createPageUrl('Explore') + '?difficulty=beginner'}>
              <Button variant="outline" className="rounded-full px-6 border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                <Sparkles className="mr-2 h-4 w-4" /> {t('forBeginners')}
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="px-6 lg:px-12 space-y-12 pb-12">
        {/* Headliner */}
        {headlinerSong && (
          <HeadlinerSection 
            song={headlinerSong}
            onPlay={() => window.location.href = createPageUrl('Player') + `?songId=${headlinerSong.id}`}
          />
        )}

        {/* Spotlight */}
        <SpotlightSection 
          songs={spotlightSongs}
          onSongClick={(songId) => window.location.href = createPageUrl('Player') + `?songId=${songId}`}
        />

        {/* Mix Suggestions */}
        <MixSuggestionSection 
          mixes={mixSuggestions}
          onMixClick={(mix) => window.location.href = createPageUrl('Explore')}
        />

        {/* Daily Playlist */}
        {loadingDailyPlaylist ? (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="h-5 w-5 text-rose-400" />
              <h2 className="text-2xl font-bold text-white">{t('dailyPlaylist')}</h2>
              <span className="text-zinc-500 text-sm">• {t('aiPersonalizing')}</span>
            </div>
            <Skeleton className="h-64 rounded-3xl bg-zinc-800" />
          </section>
        ) : dailyPlaylist && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="h-5 w-5 text-rose-400" />
              <h2 className="text-2xl font-bold text-white">{t('dailyPlaylist')}</h2>
              <span className="text-zinc-500 text-sm">• {aiDailyPlaylist ? t('aiPersonalized') : t('updatedDaily')}</span>
            </div>
            {aiDailyPlaylist?.aiReason && (
              <div className="mb-4 p-4 rounded-xl bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border border-emerald-500/30">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-emerald-400 font-medium text-sm mb-1">{t('whyThisPlaylist')}</p>
                    <p className="text-zinc-300 text-sm">{aiDailyPlaylist.aiReason}</p>
                  </div>
                </div>
              </div>
            )}
            <PlaylistCard
              playlist={dailyPlaylist}
              variant="featured"
              onClick={() => window.location.href = createPageUrl('Playlist') + `?id=${dailyPlaylist.id}`}
            />
          </section>
        )}

        {/* Featured Playlists */}
        {featuredPlaylists.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-white text-2xl font-bold">{t('featuredCollections')}</h2>
                <p className="text-zinc-500 text-sm mt-1">{t('curatedPlaylists')}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {playlistsLoading ? (
                <>
                  <Skeleton className="h-64 rounded-3xl bg-zinc-800" />
                  <Skeleton className="h-64 rounded-3xl bg-zinc-800" />
                </>
              ) : (
                featuredPlaylists.slice(0, 2).map(playlist => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    variant="featured"
                    onClick={() => window.location.href = createPageUrl('Playlist') + `?id=${playlist.id}`}
                  />
                ))
              )}
            </div>
          </section>
        )}

        {/* Recently Played */}
        {recentlyPlayed.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-emerald-400" />
                <h2 className="text-white text-xl font-bold">{t('continueLearning')}</h2>
              </div>
              <Link to={createPageUrl('Library')} className="text-emerald-400 text-sm hover:underline flex items-center gap-1">
                {t('viewAll')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-3">
              {recentlyPlayed.map(song => (
                <SongCard
                  key={song.id}
                  song={song}
                  onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
                />
              ))}
            </div>
          </section>
        )}

        {/* Popular Songs */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              <h2 className="text-white text-xl font-bold">{t('popularSongs')}</h2>
            </div>
            <Link to={createPageUrl('Explore')} className="text-emerald-400 text-sm hover:underline flex items-center gap-1">
              {t('exploreAll')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          {songsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-2xl bg-zinc-800" />
                  <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                  <Skeleton className="h-3 w-1/2 bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-3">
              {songs.slice(0, 10).map(song => (
                <SongCard
                  key={song.id}
                  song={song}
                  onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
                />
              ))}
            </div>
          )}
        </section>

        {/* German Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🇩🇪</span>
              <h2 className="text-white text-xl font-bold">{t('learnGerman')}</h2>
            </div>
            <Link to={createPageUrl('Explore') + '?language=german'} className="text-emerald-400 text-sm hover:underline flex items-center gap-1">
              {t('seeAll')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-3">
            {songs.filter(s => s.language === 'german').slice(0, 8).map(song => (
              <SongCard
                key={song.id}
                song={song}
                onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
              />
            ))}
          </div>
        </section>

        {/* English Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🇬🇧</span>
              <h2 className="text-white text-xl font-bold">{t('learnEnglish')}</h2>
            </div>
            <Link to={createPageUrl('Explore') + '?language=english'} className="text-emerald-400 text-sm hover:underline flex items-center gap-1">
              {t('seeAll')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-3">
            {songs.filter(s => s.language === 'english').slice(0, 8).map(song => (
              <SongCard
                key={song.id}
                song={song}
                onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
              />
            ))}
          </div>
        </section>

        {/* All Playlists */}
        {playlists.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-xl font-bold">{t('browsePlaylists')}</h2>
              <Link to={createPageUrl('Library')} className="text-emerald-400 text-sm hover:underline flex items-center gap-1">
                {t('viewAll')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-3">
              {playlists.slice(0, 8).map(playlist => (
                <PlaylistCard
                  key={playlist.id}
                  playlist={playlist}
                  onClick={() => window.location.href = createPageUrl('Playlist') + `?id=${playlist.id}`}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}