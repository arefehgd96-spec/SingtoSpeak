import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Music, ListMusic, Sparkles, Settings, User, Library as LibraryIcon, Shuffle, Disc, Video, Mic, Download, Clock, Wand2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import SongCard from '@/components/cards/SongCard';
import PlaylistCard from '@/components/cards/PlaylistCard';
import PlaylistGenerator from '@/components/playlists/PlaylistGenerator';
import SongGenerator from '@/components/songs/SongGenerator';
import DownloadManager from '@/components/downloads/DownloadManager';
import { useTranslation } from '@/components/TranslationProvider';

export default function Library() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('my-mix');
  const [showGenerator, setShowGenerator] = useState(false);
  const [showSongGenerator, setShowSongGenerator] = useState(false);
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

  const { data: playlists = [], isLoading: playlistsLoading } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => base44.entities.Playlist.list('-created_date', 50)
  });

  const { data: songs = [], isLoading: songsLoading } = useQuery({
    queryKey: ['songs'],
    queryFn: () => base44.entities.Song.list('-created_date', 100)
  });

  return (
    <div className="min-h-screen px-6 lg:px-12 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white text-2xl font-bold">{t('library')}</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-400 hover:text-white"
            onClick={() => setShowSongGenerator(true)}
          >
            <Wand2 className="h-4 w-4 mr-2" />
            {t('generateSong')}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-white"
            onClick={() => window.location.href = createPageUrl('Settings')}
          >
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-white"
            onClick={() => window.location.href = createPageUrl('Profile')}
          >
            <User className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-transparent border-0 mb-6 justify-start gap-4 h-auto p-0">
          <TabsTrigger value="my-mix" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Shuffle className="h-3.5 w-3.5 mr-1.5" />
            {t('myMix')}
          </TabsTrigger>
          <TabsTrigger value="playlists" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <ListMusic className="h-3.5 w-3.5 mr-1.5" />
            {t('playlists')}
          </TabsTrigger>
          <TabsTrigger value="albums" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Disc className="h-3.5 w-3.5 mr-1.5" />
            {t('albums')}
          </TabsTrigger>
          <TabsTrigger value="tracks" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Music className="h-3.5 w-3.5 mr-1.5" />
            {t('tracks')}
          </TabsTrigger>
          <TabsTrigger value="videos" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Video className="h-3.5 w-3.5 mr-1.5" />
            {t('videos')}
          </TabsTrigger>
          <TabsTrigger value="artists" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Mic className="h-3.5 w-3.5 mr-1.5" />
            {t('artists')}
          </TabsTrigger>
          <TabsTrigger value="downloads" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t('downloads')}
          </TabsTrigger>
          <TabsTrigger value="recent" className="data-[state=active]:text-white text-zinc-500 border-b-2 border-transparent data-[state=active]:border-white rounded-none px-0 pb-2 text-sm">
            <Clock className="h-3.5 w-3.5 mr-1.5" />
            {t('recentActivity')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-mix">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
              <Shuffle className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="text-white text-base font-medium mb-1">My Mix coming soon</h3>
            <p className="text-zinc-500 text-sm max-w-md">
              Personalized mixes based on your listening habits
            </p>
          </div>
        </TabsContent>

        <TabsContent value="playlists">
          {playlistsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-2xl bg-zinc-800" />
                  <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                  <Skeleton className="h-3 w-1/2 bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : playlists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
                <ListMusic className="h-6 w-6 text-zinc-600" />
              </div>
              <h3 className="text-white text-base font-medium mb-1">No playlists yet</h3>
              <p className="text-zinc-500 text-sm max-w-md mb-4">
                Explore songs and create your first playlist
              </p>
              <Link to={createPageUrl('Explore')}>
                <Button className="bg-white text-black hover:bg-zinc-200 text-sm">
                  Explore Songs
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {playlists.map((playlist, index) => (
                <motion.div
                  key={playlist.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.3 }}
                >
                  <PlaylistCard
                    playlist={playlist}
                    onClick={() => window.location.href = createPageUrl('Playlist') + `?id=${playlist.id}`}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="albums">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
              <Disc className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="text-white text-base font-medium mb-1">No albums yet</h3>
            <p className="text-zinc-500 text-sm max-w-md">
              Albums will appear here once you save them
            </p>
          </div>
        </TabsContent>

        <TabsContent value="tracks">
          {songsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-2xl bg-zinc-800" />
                  <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                  <Skeleton className="h-3 w-1/2 bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : songs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
                <Music className="h-6 w-6 text-zinc-600" />
              </div>
              <h3 className="text-white text-base font-medium mb-1">No songs yet</h3>
              <p className="text-zinc-500 text-sm max-w-md">
                Songs will appear here once they're added to the library
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {songs.map((song, index) => (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.3 }}
                >
                  <SongCard
                    song={song}
                    onClick={() => window.location.href = createPageUrl('Player') + `?songId=${song.id}`}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="videos">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
              <Video className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="text-white text-base font-medium mb-1">No videos yet</h3>
            <p className="text-zinc-500 text-sm max-w-md">
              Music videos will appear here once you save them
            </p>
          </div>
        </TabsContent>

        <TabsContent value="artists">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
              <Mic className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="text-white text-base font-medium mb-1">No artists yet</h3>
            <p className="text-zinc-500 text-sm max-w-md">
              Follow artists to see them here
            </p>
          </div>
        </TabsContent>

        <TabsContent value="downloads">
          <DownloadManager user={user} />
        </TabsContent>

        <TabsContent value="recent">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-3">
              <Clock className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="text-white text-base font-medium mb-1">No recent activity</h3>
            <p className="text-zinc-500 text-sm max-w-md">
              Your recent listening activity will appear here
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* AI Generators */}
      <AnimatePresence>
        {showGenerator && user && (
          <PlaylistGenerator 
            onClose={() => setShowGenerator(false)}
            user={user}
          />
        )}
        {showSongGenerator && user && (
          <SongGenerator 
            onClose={() => setShowSongGenerator(false)}
            user={user}
          />
        )}
      </AnimatePresence>
    </div>
  );
}