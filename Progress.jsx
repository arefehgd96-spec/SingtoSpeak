import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Trophy, 
  BookOpen, 
  Music, 
  Flame,
  Target,
  TrendingUp,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import SongCard from '@/components/cards/SongCard';
import { useTranslation } from '@/components/TranslationProvider';

export default function Progress() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: progress = [], isLoading: progressLoading } = useQuery({
    queryKey: ['progress', user?.email],
    queryFn: () => base44.entities.UserProgress.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const { data: songs = [], isLoading: songsLoading } = useQuery({
    queryKey: ['songs'],
    queryFn: () => base44.entities.Song.list()
  });

  // Calculate stats
  const totalSongs = songs.length;
  const songsPlayed = progress.filter(p => p.play_count > 0).length;
  const totalWordsLearned = progress.reduce((acc, p) => acc + (p.learned_words?.length || 0), 0);
  const totalPlays = progress.reduce((acc, p) => acc + (p.play_count || 0), 0);

  // Get recently played
  const recentlyPlayed = progress
    .filter(p => p.last_played)
    .sort((a, b) => new Date(b.last_played) - new Date(a.last_played))
    .slice(0, 6)
    .map(p => songs.find(s => s.id === p.song_id))
    .filter(Boolean);

  // Language breakdown
  const germanSongs = songs.filter(s => s.language === 'german');
  const englishSongs = songs.filter(s => s.language === 'english');
  const germanPlayed = progress.filter(p => {
    const song = songs.find(s => s.id === p.song_id);
    return song?.language === 'german' && p.play_count > 0;
  }).length;
  const englishPlayed = progress.filter(p => {
    const song = songs.find(s => s.id === p.song_id);
    return song?.language === 'english' && p.play_count > 0;
  }).length;

  const isLoading = progressLoading || songsLoading;

  const stats = [
    { 
      icon: Music, 
      label: t('songsPlayed'), 
      value: songsPlayed, 
      total: totalSongs,
      color: 'from-emerald-500 to-teal-500' 
    },
    { 
      icon: BookOpen, 
      label: t('wordsLearned'), 
      value: totalWordsLearned, 
      color: 'from-violet-500 to-purple-500' 
    },
    { 
      icon: Flame, 
      label: t('totalPlays'), 
      value: totalPlays, 
      color: 'from-orange-500 to-red-500' 
    },
  ];

  return (
    <div className="min-h-screen px-6 lg:px-12 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-white text-3xl font-bold">{t('yourProgress')}</h1>
            <p className="text-zinc-400">{t('trackYourJourney')}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-zinc-400 text-sm">{stat.label}</p>
                    <p className="text-white text-4xl font-bold mt-2">
                      {isLoading ? <Skeleton className="h-10 w-16 bg-zinc-800" /> : stat.value}
                    </p>
                    {stat.total && !isLoading && (
                      <p className="text-zinc-500 text-sm mt-1">{t('of')} {stat.total} {t('total')}</p>
                    )}
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Language Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <span className="text-2xl">🇩🇪</span>
                {t('germanProgress')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full bg-zinc-800" />
                  <Skeleton className="h-2 w-full bg-zinc-800" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-zinc-400">{t('songsCompleted')}</span>
                    <span className="text-white font-medium">
                      {germanPlayed} / {germanSongs.length}
                    </span>
                  </div>
                  <ProgressBar 
                    value={germanSongs.length > 0 ? (germanPlayed / germanSongs.length) * 100 : 0} 
                    className="h-2 bg-zinc-800"
                  />
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <span className="text-2xl">🇬🇧</span>
                {t('englishProgress')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full bg-zinc-800" />
                  <Skeleton className="h-2 w-full bg-zinc-800" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-zinc-400">{t('songsCompleted')}</span>
                    <span className="text-white font-medium">
                      {englishPlayed} / {englishSongs.length}
                    </span>
                  </div>
                  <ProgressBar 
                    value={englishSongs.length > 0 ? (englishPlayed / englishSongs.length) * 100 : 0} 
                    className="h-2 bg-zinc-800"
                  />
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <Clock className="h-5 w-5 text-emerald-400" />
            <h2 className="text-white text-xl font-bold">{t('continueLearning')}</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentlyPlayed.map((song, index) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
              >
                <SongCard
                  song={song}
                  onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
                />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!isLoading && progress.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
            <Target className="h-8 w-8 text-zinc-600" />
          </div>
          <h3 className="text-white text-lg font-medium mb-2">{t('startYourJourney')}</h3>
          <p className="text-zinc-500 max-w-md">
            {t('listenAndLearn')}
          </p>
        </div>
      )}
    </div>
  );
}