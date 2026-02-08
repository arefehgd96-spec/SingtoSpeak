import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  Play, 
  Shuffle, 
  Clock, 
  MoreHorizontal,
  Heart
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import SongCard from '@/components/cards/SongCard';
import DownloadButton from '@/components/downloads/DownloadButton';
import { useTranslation } from '@/components/TranslationProvider';

export default function Playlist() {
  const { t } = useTranslation();
  const urlParams = new URLSearchParams(window.location.search);
  const playlistId = urlParams.get('id');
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

  const { data: playlist, isLoading: playlistLoading } = useQuery({
    queryKey: ['playlist', playlistId],
    queryFn: () => base44.entities.Playlist.filter({ id: playlistId }),
    select: (data) => data[0],
    enabled: !!playlistId
  });

  const { data: allSongs = [], isLoading: songsLoading } = useQuery({
    queryKey: ['songs'],
    queryFn: () => base44.entities.Song.list()
  });

  const playlistSongs = playlist?.song_ids
    ?.map(id => allSongs.find(s => s.id === id))
    .filter(Boolean) || [];

  const totalDuration = playlistSongs.reduce((acc, s) => acc + (s.duration_seconds || 180), 0);
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours} ${t('hr')} ${mins} ${t('min')}`;
    return `${mins} ${t('min')}`;
  };

  const languageFlags = {
    german: '🇩🇪',
    english: '🇬🇧',
    mixed: '🌍'
  };

  const isLoading = playlistLoading || songsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen px-6 lg:px-12 py-8">
        <Skeleton className="w-20 h-10 mb-8 bg-zinc-800" />
        <div className="flex flex-col md:flex-row gap-8 mb-12">
          <Skeleton className="w-64 h-64 rounded-2xl bg-zinc-800" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-64 bg-zinc-800" />
            <Skeleton className="h-4 w-48 bg-zinc-800" />
            <Skeleton className="h-4 w-32 bg-zinc-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="min-h-screen px-6 lg:px-12 py-8 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-white text-xl font-bold mb-2">{t('playlistNotFound')}</h2>
          <Link to={createPageUrl('Library')}>
            <Button variant="outline" className="border-zinc-700">
              {t('backToLibrary')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-900/30 via-zinc-950 to-zinc-950" />
        {playlist.cover_image && (
          <div 
            className="absolute top-0 left-0 right-0 h-96 opacity-20 blur-3xl"
            style={{ backgroundImage: `url(${playlist.cover_image})`, backgroundSize: 'cover' }}
          />
        )}
      </div>

      <div className="relative z-10 px-6 lg:px-12 py-8">
        {/* Back Button */}
        <Link to={createPageUrl('Library')}>
          <Button variant="ghost" className="text-zinc-400 hover:text-white mb-6">
            <ChevronLeft className="h-5 w-5 mr-1" />
            {t('back')}
          </Button>
        </Link>

        {/* Playlist Header */}
        <div className="flex flex-col md:flex-row gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl shadow-black/50 flex-shrink-0 mx-auto md:mx-0"
          >
            {playlist.cover_image ? (
              <img 
                src={playlist.cover_image} 
                alt={playlist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600" />
            )}
          </motion.div>

          <div className="flex flex-col justify-end text-center md:text-left">
            <p className="text-zinc-400 text-sm uppercase tracking-wider mb-2">{t('playlist')}</p>
            <h1 className="text-white text-4xl lg:text-6xl font-bold mb-4">{playlist.name}</h1>
            
            {playlist.description && (
              <p className="text-zinc-400 mb-4 max-w-lg">{playlist.description}</p>
            )}

            <div className="flex items-center gap-3 justify-center md:justify-start flex-wrap">
              <span className="text-2xl">{languageFlags[playlist.language]}</span>
              {playlist.difficulty && playlist.difficulty !== 'mixed' && (
                <Badge variant="outline" className="text-zinc-400 border-zinc-700 capitalize">
                  {playlist.difficulty}
                </Badge>
              )}
              <span className="text-zinc-500 text-sm">
                {playlistSongs.length} {t('songs_plural')} • {formatDuration(totalDuration)}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-6 justify-center md:justify-start flex-wrap">
              <Button 
                size="lg"
                className="bg-emerald-500 hover:bg-emerald-600 rounded-full px-8"
                onClick={() => {
                  if (playlistSongs.length > 0) {
                    window.location.href = createPageUrl('Player') + `?songId=${playlistSongs[0].id}`;
                  }
                }}
              >
                <Play className="h-5 w-5 mr-2" fill="white" />
                {t('play')}
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="rounded-full border-zinc-700 text-zinc-300"
              >
                <Shuffle className="h-5 w-5 mr-2" />
                {t('shuffle')}
              </Button>
              <DownloadButton itemType="playlist" itemId={playlistId} user={user} size="lg" />
            </div>
          </div>
        </div>

        {/* Songs List */}
        {playlistSongs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-500">{t('noSongsInPlaylist')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {playlistSongs.map((song, index) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-zinc-800/50 cursor-pointer group transition-colors"
              >
                <span className="w-8 text-center text-zinc-500 group-hover:hidden">
                  {index + 1}
                </span>
                <Play className="w-8 h-4 text-white hidden group-hover:block" />
                
                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  {song.cover_image ? (
                    <img src={song.cover_image} alt={song.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-600 to-teal-700" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{song.title}</p>
                  <p className="text-zinc-500 text-sm truncate">{song.artist}</p>
                </div>

                <span className="text-xl">{song.language === 'german' ? '🇩🇪' : '🇬🇧'}</span>

                <Badge variant="outline" className="text-zinc-500 border-zinc-700 capitalize hidden sm:flex">
                  {song.difficulty}
                </Badge>

                <span className="text-zinc-500 text-sm hidden md:block">
                  {Math.floor((song.duration_seconds || 180) / 60)}:{((song.duration_seconds || 180) % 60).toString().padStart(2, '0')}
                </span>

                <Button variant="ghost" size="icon" className="text-zinc-500 opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}