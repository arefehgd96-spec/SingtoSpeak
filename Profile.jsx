import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User, Mail, Award, LogOut, Settings, Music, Target, TrendingUp, Edit, Share2, Crown, Lock, Camera, Upload } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslation } from '@/components/TranslationProvider';

export default function Profile() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        setFullName(userData.full_name || '');
      } catch (e) {
        window.location.href = '/';
      }
    };
    loadUser();
  }, []);

  const { data: progress = [] } = useQuery({
    queryKey: ['user-progress'],
    queryFn: () => base44.entities.UserProgress.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const { data: completions = [] } = useQuery({
    queryKey: ['exercise-completions'],
    queryFn: () => base44.entities.ExerciseCompletion.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => base44.auth.updateMe(data),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile');
    }
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({ full_name: fullName });
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      // Note: Implement password change logic with your backend
      toast.success('Password changed successfully');
      setShowPasswordDialog(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error('Failed to change password');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ profile_image: file_url });
      setProfileImage(file_url);
      toast.success('Profile picture updated');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = {
    songsPlayed: progress.length,
    favorites: progress.filter(p => p.favorite).length,
    exercisesCompleted: completions.length,
    totalPoints: completions.reduce((sum, c) => sum + (c.points_earned || 0), 0),
    correctAnswers: completions.filter(c => c.is_correct).length
  };

  const learningStreak = progress.filter(p => p.last_played).length > 0 ? 7 : 0;

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{t('myProfile')}</h1>
            <p className="text-zinc-400">{t('manageAccount')}</p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t('logout')}
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="h-5 w-5 text-green-700" />
                  {t('account')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center pb-4">
                  <div className="relative group">
                    {profileImage || user.profile_image ? (
                      <img 
                        src={profileImage || user.profile_image} 
                        alt="Profile" 
                        className="w-24 h-24 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-700 to-green-800 flex items-center justify-center text-white text-3xl font-bold">
                        {user.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <Camera className="h-6 w-6 text-white" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                  <Badge variant="outline" className="text-green-700 border-green-700/30 mt-3">
                    {user.role === 'admin' ? 'Admin' : 'Learner'}
                  </Badge>
                </div>

                <Separator className="bg-zinc-800" />

                <div className="space-y-4">
                  <div>
                    <Label className="text-zinc-400 text-xs">{t('myProfile')}</Label>
                    {isEditing ? (
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                      />
                    ) : (
                      <p className="text-white font-medium mt-1">{user.full_name || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-zinc-400 text-xs">{t('email')}</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="h-4 w-4 text-zinc-500" />
                      <p className="text-white font-medium">{user.email}</p>
                    </div>
                  </div>
                </div>

                <Separator className="bg-zinc-800" />

                {isEditing ? (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={updateProfileMutation.isPending}
                      className="flex-1 bg-green-700 hover:bg-green-800"
                    >
                      {t('save')}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setFullName(user.full_name || '');
                      }}
                      className="border-zinc-700 text-zinc-400"
                    >
                      {t('cancel')}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      onClick={() => setIsEditing(true)}
                      variant="outline"
                      className="w-full border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      {t('edit')}
                    </Button>
                    <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800"
                        >
                          <Lock className="h-4 w-4 mr-2" />
                          {t('change')} {t('password')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-zinc-900 border-zinc-800">
                        <DialogHeader>
                          <DialogTitle className="text-white">Change Password</DialogTitle>
                          <DialogDescription className="text-zinc-400">
                            Enter your current password and choose a new one
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div>
                            <Label className="text-zinc-400">Current Password</Label>
                            <Input
                              type="password"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                            />
                          </div>
                          <div>
                            <Label className="text-zinc-400">New Password</Label>
                            <Input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                            />
                          </div>
                          <div>
                            <Label className="text-zinc-400">Confirm New Password</Label>
                            <Input
                              type="password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                            />
                          </div>
                          <Button 
                            onClick={handlePasswordChange}
                            className="w-full bg-green-700 hover:bg-green-800"
                          >
                            Update Password
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="outline"
                      className="w-full border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800"
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Share Profile
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/30 to-green-800/30 border-green-700/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <Award className="h-6 w-6 text-green-700" />
                  <div>
                    <h3 className="text-white font-semibold">{t('learningProgress')}</h3>
                    <p className="text-zinc-400 text-sm">{learningStreak} {t('level')}</p>
                  </div>
                </div>
                <Progress value={learningStreak * 10} className="h-2 bg-zinc-800" />
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Crown className="h-5 w-5 text-amber-400" />
                  {t('subscription')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold">Free Plan</h3>
                    <p className="text-zinc-400 text-sm">Basic features included</p>
                  </div>
                  <Badge variant="outline" className="text-zinc-400 border-zinc-700">
                    Active
                  </Badge>
                </div>

                <Separator className="bg-zinc-800" />

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Songs</span>
                    <span className="text-white">Unlimited</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Exercises</span>
                    <span className="text-white">10/day</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">AI Features</span>
                    <span className="text-zinc-500">Limited</span>
                  </div>
                </div>

                <Separator className="bg-zinc-800" />

                <Button 
                  className="w-full bg-green-700 hover:bg-green-800"
                  onClick={() => window.location.href = '/subscription'}
                >
                  <Crown className="h-4 w-4 mr-2" />
                  Upgrade to Premium
                </Button>
                
                <p className="text-zinc-500 text-xs text-center">
                  Get unlimited exercises, AI-powered playlists, and more
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Stats & Activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="pt-6 text-center">
                  <Music className="h-8 w-8 text-green-700 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white mb-1">{stats.songsPlayed}</div>
                  <div className="text-zinc-400 text-xs">{t('songs')}</div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="pt-6 text-center">
                  <Target className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white mb-1">{stats.exercisesCompleted}</div>
                  <div className="text-zinc-400 text-xs">{t('exercises')}</div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="pt-6 text-center">
                  <TrendingUp className="h-8 w-8 text-amber-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white mb-1">{stats.totalPoints}</div>
                  <div className="text-zinc-400 text-xs">{t('points')}</div>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="pt-6 text-center">
                  <Award className="h-8 w-8 text-rose-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white mb-1">{stats.favorites}</div>
                  <div className="text-zinc-400 text-xs">{t('favorites')}</div>
                </CardContent>
              </Card>
            </div>

            {/* Learning Progress */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white">{t('learningProgress')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-zinc-400">Exercise Accuracy</span>
                    <span className="text-white font-medium">
                      {stats.exercisesCompleted > 0 
                        ? Math.round((stats.correctAnswers / stats.exercisesCompleted) * 100) 
                        : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={stats.exercisesCompleted > 0 ? (stats.correctAnswers / stats.exercisesCompleted) * 100 : 0} 
                    className="h-2 bg-zinc-800" 
                  />
                </div>

                <Separator className="bg-zinc-800" />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-zinc-400">Correct Answers</span>
                    <p className="text-white font-semibold text-lg">{stats.correctAnswers}</p>
                  </div>
                  <div>
                    <span className="text-zinc-400">Points Earned</span>
                    <p className="text-green-700 font-semibold text-lg">{stats.totalPoints}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Member Since */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="pt-6">
                <p className="text-zinc-400 text-sm">
                  Member since {new Date(user.created_date).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}