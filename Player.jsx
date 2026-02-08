import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  Heart, 
  Share2, 
  MoreHorizontal,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Volume2,
  VolumeX,
  BookOpen,
  Languages,
  List,
  Target,
  ListMusic
} from 'lucide-react';
import { useTranslation } from '@/components/TranslationProvider';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import LyricsDisplay from '@/components/player/LyricsDisplay';
import VocabularyPanel from '@/components/vocabulary/VocabularyPanel';
import ExercisesTab from '@/components/exercises/ExercisesTab';
import SongInfoPanel from '@/components/player/SongInfoPanel';
import SimilarSongs from '@/components/player/SimilarSongs';
import PlayerSettings from '@/components/player/PlayerSettings';
import SongQueue from '@/components/player/SongQueue';
import DownloadButton from '@/components/downloads/DownloadButton';
import { useOfflineAudio } from '@/components/offline/OfflineAudioManager';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { WifiOff } from 'lucide-react';

export default function Player() {
  const { t } = useTranslation();
  const urlParams = new URLSearchParams(window.location.search);
  const songId = urlParams.get('songId');
  const queryClient = useQueryClient();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [activeTab, setActiveTab] = useState('lyrics');
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [crossfadeDuration, setCrossfadeDuration] = useState(3);
  const [eqSettings, setEqSettings] = useState({
    bass: 0,
    lowMid: 0,
    mid: 0,
    highMid: 0,
    treble: 0
  });
  const [queue, setQueue] = useState([]);
  
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const filtersRef = useRef([]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: song, isLoading } = useQuery({
    queryKey: ['song', songId],
    queryFn: () => base44.entities.Song.filter({ id: songId }),
    select: (data) => data[0],
    enabled: !!songId
  });

  const { data: allSongs = [] } = useQuery({
    queryKey: ['songs'],
    queryFn: () => base44.entities.Song.list('-created_date', 50)
  });

  const { audioSource, isOffline, hasOfflineVersion, canPlay } = useOfflineAudio(
    songId, 
    song?.audio_url
  );

  // Load user progress
  useEffect(() => {
    const loadProgress = async () => {
      if (user && songId) {
        try {
          const progressData = await base44.entities.UserProgress.filter({
            song_id: songId,
            created_by: user.email
          });
          if (progressData.length > 0) {
            setProgress(progressData[0]);
          }
        } catch (e) {}
      }
    };
    loadProgress();
  }, [user, songId]);

  const updateProgressMutation = useMutation({
    mutationFn: async (data) => {
      if (progress) {
        return base44.entities.UserProgress.update(progress.id, data);
      } else {
        return base44.entities.UserProgress.create({ song_id: songId, ...data });
      }
    },
    onSuccess: (newData) => {
      setProgress(newData);
    }
  });

  // Initialize audio context and equalizer
  useEffect(() => {
    const initAudioContext = () => {
      if (!audioContextRef.current && audioRef.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioContextRef.current = new AudioContext();
        sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
        gainNodeRef.current = audioContextRef.current.createGain();

        // Create EQ filters
        const frequencies = [60, 250, 1000, 4000, 16000];
        filtersRef.current = frequencies.map((freq) => {
          const filter = audioContextRef.current.createBiquadFilter();
          filter.type = 'peaking';
          filter.frequency.value = freq;
          filter.Q.value = 1;
          filter.gain.value = 0;
          return filter;
        });

        // Connect nodes
        sourceNodeRef.current.connect(filtersRef.current[0]);
        for (let i = 0; i < filtersRef.current.length - 1; i++) {
          filtersRef.current[i].connect(filtersRef.current[i + 1]);
        }
        filtersRef.current[filtersRef.current.length - 1].connect(gainNodeRef.current);
        gainNodeRef.current.connect(audioContextRef.current.destination);
      }
    };

    initAudioContext();
  }, []);

  // Audio controls
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [volume, isMuted, playbackRate]);

  // Update EQ
  useEffect(() => {
    if (filtersRef.current.length > 0) {
      const eqValues = [eqSettings.bass, eqSettings.lowMid, eqSettings.mid, eqSettings.highMid, eqSettings.treble];
      filtersRef.current.forEach((filter, i) => {
        filter.gain.value = eqValues[i];
      });
    }
  }, [eqSettings]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      if (!isSeeking) {
        setCurrentTime(audio.currentTime);
      }
    };
    
    const updateDuration = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    
    const handleEnded = () => setIsPlaying(false);
    
    const handleCanPlay = () => {
      updateDuration();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [isSeeking]);

  const togglePlay = async () => {
    if (audioRef.current) {
      try {
        // Resume audio context if suspended (browser autoplay policy)
        if (audioContextRef.current?.state === 'suspended') {
          await audioContextRef.current.resume();
        }
        
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } catch (error) {
        console.error('Playback error:', error);
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (value) => {
    if (audioRef.current && !isSeeking) {
      const targetDuration = duration || song?.duration_seconds || 0;
      if (targetDuration > 0) {
        const newTime = (value[0] / 100) * targetDuration;
        audioRef.current.currentTime = newTime;
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleFavorite = () => {
    updateProgressMutation.mutate({ 
      favorite: !progress?.favorite,
      last_played: new Date().toISOString()
    });
  };

  const markWordLearned = (word) => {
    const currentWords = progress?.learned_words || [];
    if (!currentWords.includes(word)) {
      updateProgressMutation.mutate({
        learned_words: [...currentWords, word],
        last_played: new Date().toISOString()
      });
    }
  };

  const addToQueue = (songToAdd) => {
    if (!queue.find(s => s.id === songToAdd.id)) {
      setQueue([...queue, songToAdd]);
    }
  };

  const removeFromQueue = (songIdToRemove) => {
    setQueue(queue.filter(s => s.id !== songIdToRemove));
  };

  const reorderQueue = (startIndex, endIndex) => {
    const result = Array.from(queue);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setQueue(result);
  };

  const playFromQueue = (songIdToPlay) => {
    window.location.href = createPageUrl('Player') + `?songId=${songIdToPlay}`;
  };

  const difficultyColors = {
    beginner: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    intermediate: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    advanced: 'bg-rose-500/20 text-rose-400 border-rose-500/30'
  };

  if (isLoading || !song) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Hidden Audio Element */}
      <audio ref={audioRef} src={audioSource} preload="metadata" />

      {/* Offline Warning */}
      {isOffline && !hasOfflineVersion && (
        <Alert className="fixed top-20 left-1/2 -translate-x-1/2 w-auto z-50 bg-amber-500/10 border-amber-500/30">
          <WifiOff className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-amber-200 text-sm ml-2">
            {t('downloading')}
          </AlertDescription>
        </Alert>
      )}

      {isOffline && hasOfflineVersion && (
        <Alert className="fixed top-20 left-1/2 -translate-x-1/2 w-auto z-50 bg-emerald-500/10 border-emerald-500/30">
          <WifiOff className="h-4 w-4 text-emerald-500" />
          <AlertDescription className="text-emerald-200 text-sm ml-2">
            {t('downloaded')}
          </AlertDescription>
        </Alert>
      )}

      {/* Background Gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/30 via-zinc-950 to-zinc-950" />
        {song.cover_image && (
          <div 
            className="absolute top-0 left-0 right-0 h-96 opacity-30 blur-3xl"
            style={{ backgroundImage: `url(${song.cover_image})`, backgroundSize: 'cover' }}
          />
        )}
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4 lg:p-6">
        <Link to={createPageUrl('Home')}>
          <Button variant="ghost" size="icon" className="text-white">
            <ChevronDown className="h-6 w-6" />
          </Button>
        </Link>
        <div className="text-center">
          <p className="text-zinc-400 text-xs uppercase tracking-wider">{t('nowPlaying')}</p>
          <p className="text-white text-sm font-medium">{song.artist}</p>
        </div>
        <Button variant="ghost" size="icon" className="text-white">
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </header>

      {/* Main Content */}
      <div className="flex-1 relative z-10 flex flex-col lg:flex-row gap-8 px-4 lg:px-12 pb-32">
        {/* Left: Song Info */}
        <div className="lg:w-1/3 flex flex-col items-center lg:sticky lg:top-8 lg:self-start">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm"
          >
            {/* Song Info */}
            <div className="text-center lg:text-left">
              <h1 className="text-white text-2xl lg:text-3xl font-bold">{song.title}</h1>
              <p className="text-zinc-400 text-lg mt-1">{song.artist}</p>
              
              <div className="flex items-center justify-center lg:justify-start gap-2 mt-4">
                <Badge variant="outline" className={difficultyColors[song.difficulty]}>
                  {song.difficulty}
                </Badge>
                <span className="text-2xl">
                  {song.language === 'german' ? '🇩🇪' : '🇬🇧'}
                </span>
                {song.genre && (
                  <Badge variant="outline" className="text-zinc-400 border-zinc-700 capitalize">
                    {song.genre}
                  </Badge>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center lg:justify-start gap-3 mt-6">
              <Button
                variant="ghost"
                size="icon"
                className={cn("text-zinc-400 hover:text-white", progress?.favorite && "text-emerald-400")}
                onClick={toggleFavorite}
              >
                <Heart className={cn("h-6 w-6", progress?.favorite && "fill-emerald-400")} />
              </Button>
              <DownloadButton 
                itemType="song" 
                itemId={songId} 
                user={user} 
                size="icon"
                song={song}
              />
              <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Right: Lyrics & Vocabulary */}
        <div className="flex-1 lg:max-w-2xl">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="bg-zinc-900/50 border border-zinc-800 w-full grid grid-cols-4">
              <TabsTrigger value="lyrics" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <Languages className="h-4 w-4 mr-2" />
                {t('lyrics')}
              </TabsTrigger>
              <TabsTrigger value="vocabulary" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <BookOpen className="h-4 w-4 mr-2" />
                {t('vocabulary')}
              </TabsTrigger>
              <TabsTrigger value="exercises" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <Target className="h-4 w-4 mr-2" />
                {t('exercises')}
              </TabsTrigger>
              <TabsTrigger value="info" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <List className="h-4 w-4 mr-2" />
                {t('info')}
              </TabsTrigger>
            </TabsList>

            <div className="mt-4 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 h-[50vh] lg:h-[60vh] overflow-hidden">
              <TabsContent value="lyrics" className="h-full m-0">
                <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                  <p className="text-zinc-400 text-sm">{t('lyrics')}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTranslation(!showTranslation)}
                    className={cn(
                      "text-sm",
                      showTranslation ? "text-emerald-400" : "text-zinc-500"
                    )}
                  >
                    <Languages className="h-4 w-4 mr-2" />
                    {t('translation')} {showTranslation ? 'On' : 'Off'}
                  </Button>
                </div>
                <LyricsDisplay 
                  lyrics={song.lyrics || []}
                  currentTime={currentTime}
                  showTranslation={showTranslation}
                />
              </TabsContent>

              <TabsContent value="vocabulary" className="h-full m-0">
                <VocabularyPanel 
                  vocabulary={song.vocabulary || []}
                  learnedWords={progress?.learned_words || []}
                  onMarkLearned={markWordLearned}
                />
              </TabsContent>

              <TabsContent value="exercises" className="h-full m-0">
                <ExercisesTab 
                  songId={songId}
                  user={user}
                />
              </TabsContent>

              <TabsContent value="info" className="h-full m-0 p-4 overflow-y-auto">
                <div className="space-y-4">
                  <SongInfoPanel song={song} />
                  <SimilarSongs currentSong={song} />
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Player Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent pt-12 pb-8 px-4 lg:px-12">
        {/* Progress Bar */}
        <div className="max-w-4xl mx-auto mb-4">
          <Slider
            value={[progressPercent]}
            max={100}
            step={0.1}
            onValueChange={handleSeek}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-zinc-500 mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration || song.duration_seconds || 0)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white hidden sm:flex">
              <Shuffle className="h-5 w-5" />
            </Button>
            <PlayerSettings
              playbackRate={playbackRate}
              onPlaybackRateChange={setPlaybackRate}
              crossfadeDuration={crossfadeDuration}
              onCrossfadeDurationChange={setCrossfadeDuration}
              eqSettings={eqSettings}
              onEqChange={setEqSettings}
            />
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-white hover:text-emerald-400">
              <SkipBack className="h-6 w-6" />
            </Button>
            
            <Button
              size="icon"
              className="w-16 h-16 rounded-full bg-white hover:bg-zinc-200 text-black"
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="h-7 w-7" />
              ) : (
                <Play className="h-7 w-7 ml-1" />
              )}
            </Button>
            
            <Button variant="ghost" size="icon" className="text-white hover:text-emerald-400">
              <SkipForward className="h-6 w-6" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white relative">
                  <ListMusic className="h-5 w-5" />
                  {queue.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full text-[10px] font-bold flex items-center justify-center">
                      {queue.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-96 bg-zinc-950 border-zinc-800 p-0">
                <SongQueue
                  queue={queue}
                  currentSongId={songId}
                  onReorder={reorderQueue}
                  onRemove={removeFromQueue}
                  onPlayNow={playFromQueue}
                />
              </SheetContent>
            </Sheet>

            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white hidden sm:flex">
              <Repeat className="h-5 w-5" />
            </Button>
            
            <div className="hidden md:flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-zinc-400 hover:text-white"
                onClick={() => setIsMuted(!isMuted)}
              >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                max={100}
                step={1}
                onValueChange={(v) => {
                  setVolume(v[0]);
                  setIsMuted(false);
                }}
                className="w-24"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}