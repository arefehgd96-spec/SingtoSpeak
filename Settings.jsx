import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Bell, 
  Globe, 
  Volume2, 
  Shield, 
  Trash2,
  ChevronRight,
  LogOut,
  Download,
  Link2,
  User,
  Folder,
  HelpCircle,
  BookOpen,
  FileText,
  Settings as SettingsIcon,
  Languages,
  Moon,
  Sun
} from 'lucide-react';
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useTheme } from '@/components/ThemeProvider';
import { useTranslation } from '@/components/TranslationProvider';
import LanguageSwitcher from '@/components/language/LanguageSwitcher';

export default function Settings() {
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data) => base44.auth.updateMe(data),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      toast.success(t('settingsUpdated') || 'Settings updated');
    },
    onError: () => {
      toast.error(t('settingsUpdateFailed') || 'Failed to update settings');
    }
  });

  const handleTranslationLanguageChange = async (language) => {
    await base44.auth.updateMe({ translation_language: language });
    setUser({ ...user, translation_language: language });
    toast.success(t('translationLanguageUpdated') || 'Translation language updated');
  };

  const handleToggle = (field, value) => {
    updateSettingsMutation.mutate({ [field]: value });
  };

  return (
    <div className="min-h-screen px-6 py-8 lg:px-12">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">{t('settings')}</h1>
          <p className="text-zinc-400">{t('account')}</p>
        </div>

        <div className="space-y-6">
          {/* Account */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white">{t('account')}</CardTitle>
              <CardDescription>{t('manageAccountSettings')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('email')}</p>
                  <p className="text-zinc-500 text-sm">{user?.email}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('change')}
                </Button>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('password')}</p>
                  <p className="text-zinc-500 text-sm">••••••••</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('change')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Bell className="h-5 w-5" />
                {t('notifications')}
              </CardTitle>
              <CardDescription>{t('manageNotifications')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="push-notif" className="text-white font-medium">{t('pushNotifications')}</Label>
                  <p className="text-zinc-500 text-sm">{t('pushNotificationsDesc')}</p>
                </div>
                <Switch id="push-notif" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="email-notif" className="text-white font-medium">{t('emailNotifications')}</Label>
                  <p className="text-zinc-500 text-sm">{t('emailNotificationsDesc')}</p>
                </div>
                <Switch id="email-notif" />
              </div>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Sun className="h-5 w-5" />
                {t('appearance')}
              </CardTitle>
              <CardDescription>{t('customizeAppearance')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="py-3">
                <Label className="text-foreground font-medium">{t('theme')}</Label>
                <p className="text-muted-foreground text-sm mb-3">{t('chooseTheme')}</p>
                <div className="flex gap-3">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    onClick={() => toggleTheme('light')}
                    className="flex-1"
                  >
                    <Sun className="h-4 w-4 mr-2" />
                    {t('light')}
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    onClick={() => toggleTheme('dark')}
                    className="flex-1"
                  >
                    <Moon className="h-4 w-4 mr-2" />
                    {t('dark')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language Settings */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Languages className="h-5 w-5" />
                {t('languageSettings')}
              </CardTitle>
              <CardDescription>{t('chooseLanguages')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="py-3">
                <Label className="text-white font-medium">{t('appLanguage')}</Label>
                <p className="text-zinc-500 text-sm mb-3">{t('appLanguageDesc')}</p>
                <LanguageSwitcher />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="py-3">
                <Label className="text-white font-medium">{t('translationLanguage')}</Label>
                <p className="text-zinc-500 text-sm mb-3">{t('translationLanguageDesc')}</p>
                <Select 
                  value={user?.translation_language || 'fa'} 
                  onValueChange={handleTranslationLanguageChange}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                    <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                    <SelectItem value="fa">🇮🇷 فارسی</SelectItem>
                    <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Learning Preferences */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Globe className="h-5 w-5" />
                {t('learning')}
              </CardTitle>
              <CardDescription>{t('customizeExperience')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="auto-translate" className="text-white font-medium">{t('autoTranslateLyrics')}</Label>
                  <p className="text-zinc-500 text-sm">{t('autoTranslateLyricsDesc')}</p>
                </div>
                <Switch id="auto-translate" defaultChecked />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="daily-reminder" className="text-white font-medium">{t('dailyReminder')}</Label>
                  <p className="text-zinc-500 text-sm">{t('dailyReminderDesc')}</p>
                </div>
                <Switch id="daily-reminder" />
              </div>
            </CardContent>
          </Card>

          {/* Audio & Playback */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                {t('audio')}
              </CardTitle>
              <CardDescription>{t('audioPlaybackSettings')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('audioQuality')}</p>
                  <p className="text-zinc-500 text-sm">{t('high')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="autoplay" className="text-white font-medium">{t('autoplay')}</Label>
                  <p className="text-zinc-500 text-sm">{t('autoplayDesc')}</p>
                </div>
                <Switch id="autoplay" defaultChecked />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="crossfade" className="text-white font-medium">{t('crossfade')}</Label>
                  <p className="text-zinc-500 text-sm">{t('crossfadeDesc')}</p>
                </div>
                <Switch id="crossfade" />
              </div>
            </CardContent>
          </Card>

          {/* Driving Mode */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                {t('drivingMode')}
              </CardTitle>
              <CardDescription>{t('drivingModeDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="driving-mode" className="text-white font-medium">{t('enableDrivingMode')}</Label>
                  <p className="text-zinc-500 text-sm">{t('drivingModeFeatures')}</p>
                </div>
                <Switch 
                  id="driving-mode" 
                  checked={user?.driving_mode || false}
                  onCheckedChange={(checked) => handleToggle('driving_mode', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Downloads */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Download className="h-5 w-5" />
                {t('downloads')}
              </CardTitle>
              <CardDescription>{t('manageOfflineContent')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="offline-mode" className="text-white font-medium">{t('offlineMode')}</Label>
                  <p className="text-zinc-500 text-sm">{t('offlineModeDesc')}</p>
                </div>
                <Switch 
                  id="offline-mode"
                  checked={user?.offline_mode || false}
                  onCheckedChange={(checked) => handleToggle('offline_mode', checked)}
                />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('downloadQuality')}</p>
                  <p className="text-zinc-500 text-sm">{t('high')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="download-wifi" className="text-white font-medium">{t('downloadWifiOnly')}</Label>
                  <p className="text-zinc-500 text-sm">{t('saveMobileData')}</p>
                </div>
                <Switch id="download-wifi" defaultChecked />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('storageLocation')}</p>
                  <p className="text-zinc-500 text-sm">{t('internalStorage')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Connect */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Link2 className="h-5 w-5" />
                {t('connect')}
              </CardTitle>
              <CardDescription>{t('linkSocialAccounts')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">Facebook</p>
                  <p className="text-zinc-500 text-sm">{t('notConnected')}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('connect')}
                </Button>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">Spotify</p>
                  <p className="text-zinc-500 text-sm">{t('notConnected')}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('connect')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Manage Account */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="h-5 w-5" />
                {t('manageAccountFull')}
              </CardTitle>
              <CardDescription>{t('subscriptionBilling')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('subscriptionPlan')}</p>
                  <p className="text-zinc-500 text-sm">{t('free')}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('upgrade')}
                </Button>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('paymentMethod')}</p>
                  <p className="text-zinc-500 text-sm">{t('noPaymentMethod')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* My Content */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Folder className="h-5 w-5" />
                {t('myContent')}
              </CardTitle>
              <CardDescription>{t('manageUploads')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('uploadedSongs')}</p>
                  <p className="text-zinc-500 text-sm">0 {t('songs')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('createdPlaylists')}</p>
                  <p className="text-zinc-500 text-sm">{t('viewAndEdit')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Help Center */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                {t('helpCenter')}
              </CardTitle>
              <CardDescription>{t('getHelpSupport')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('faqs')}</p>
                  <p className="text-zinc-500 text-sm">{t('faqsDesc')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('contactSupport')}</p>
                  <p className="text-zinc-500 text-sm">{t('contactSupportDesc')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Setup Guide */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {t('setupGuide')}
              </CardTitle>
              <CardDescription>{t('learnHowToUse')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('gettingStarted')}</p>
                  <p className="text-zinc-500 text-sm">{t('gettingStartedDesc')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('learningTips')}</p>
                  <p className="text-zinc-500 text-sm">{t('learningTipsDesc')}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Privacy Notice */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t('privacyNotice')}
              </CardTitle>
              <CardDescription>{t('howWeHandleData')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('viewPrivacyPolicy')}</p>
                  <p className="text-zinc-500 text-sm">{t('lastUpdated')}: January 2026</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Privacy Preferences */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <SettingsIcon className="h-5 w-5" />
                {t('privacyPreferences')}
              </CardTitle>
              <CardDescription>{t('controlPrivacy')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="private-profile" className="text-white font-medium">{t('privateProfile')}</Label>
                  <p className="text-zinc-500 text-sm">{t('privateProfileDesc')}</p>
                </div>
                <Switch id="private-profile" />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <Label htmlFor="analytics" className="text-white font-medium">{t('analytics')}</Label>
                  <p className="text-zinc-500 text-sm">{t('analyticsDesc')}</p>
                </div>
                <Switch id="analytics" defaultChecked />
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('downloadYourData')}</p>
                  <p className="text-zinc-500 text-sm">{t('downloadYourDataDesc')}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-zinc-400">
                  {t('request')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Terms & Conditions */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {t('termsConditions')}
              </CardTitle>
              <CardDescription>{t('legalInfo')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white font-medium">{t('viewTermsOfService')}</p>
                  <p className="text-zinc-500 text-sm">{t('lastUpdated')}: January 2026</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="bg-zinc-900/50 border-red-900/50">
            <CardHeader>
              <CardTitle className="text-red-400 flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                {t('dangerZone')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-800"
                onClick={() => base44.auth.logout()}
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('logout')}
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('deleteAccount')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}