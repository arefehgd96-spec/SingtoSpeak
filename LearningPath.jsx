import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft } from 'lucide-react';
import { Button } from "@/components/ui/button";
import PersonalizedRecommendations from '@/components/learning/PersonalizedRecommendations';
import GermanLearningSection from '@/components/sections/GermanLearningSection';
import { useTranslation } from '@/components/TranslationProvider';

export default function LearningPath() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        window.location.href = createPageUrl('Home');
      }
    };
    loadUser();
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-6 lg:px-12 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <Link to={createPageUrl('Home')}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-foreground text-3xl font-bold">{t('learningPath')}</h1>
          <p className="text-muted-foreground">{t('recommendations')}</p>
        </div>
      </div>

      {/* Grammar Learning Section */}
      <GermanLearningSection userLevel={user?.cefr_level || 'A2'} showGrammar={true} />

      {/* Personalized Content */}
      <div className="max-w-4xl mt-12">
        <PersonalizedRecommendations user={user} />
      </div>
    </div>
  );
}