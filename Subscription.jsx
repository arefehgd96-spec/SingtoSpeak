import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Check, Sparkles, Crown, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from '@/components/TranslationProvider';

const getPlans = (t) => [
  {
    id: 'free',
    name: t('free'),
    price: '€0',
    period: t('forever'),
    icon: Sparkles,
    color: 'from-zinc-700 to-zinc-800',
    features: [
      { text: t('tenSongsPerMonth'), included: true },
      { text: t('basicExercises'), included: true },
      { text: t('communitySupport'), included: true },
      { text: t('offlineListening'), included: false },
      { text: t('advancedExercises'), included: false },
      { text: t('aiPlaylistGeneration'), included: false },
      { text: t('prioritySupport'), included: false },
      { text: t('adFreeExperience'), included: false }
    ]
  },
  {
    id: 'premium',
    name: t('premium'),
    price: '€9.99',
    period: t('perMonth'),
    icon: Crown,
    color: 'from-emerald-600 to-teal-600',
    popular: true,
    features: [
      { text: t('unlimitedSongs'), included: true },
      { text: t('allExerciseTypes'), included: true },
      { text: t('offlineListening'), included: true },
      { text: t('aiPlaylistGeneration'), included: true },
      { text: t('advancedAnalytics'), included: true },
      { text: t('prioritySupport'), included: true },
      { text: t('adFreeExperience'), included: true },
      { text: t('earlyAccessFeatures'), included: true }
    ]
  },
  {
    id: 'pro',
    name: t('pro'),
    price: '€14.99',
    period: t('perMonth'),
    icon: Zap,
    color: 'from-amber-600 to-orange-600',
    features: [
      { text: t('everythingInPremium'), included: true },
      { text: t('oneOnOneTutoring'), included: true },
      { text: t('customLearningPaths'), included: true },
      { text: t('certificateOfCompletion'), included: true },
      { text: t('exclusiveContent'), included: true },
      { text: t('priorityFeatureRequests'), included: true },
      { text: t('whiteGloveSupport'), included: true },
      { text: t('lifetimeAccessCourses'), included: true }
    ]
  }
];

export default function Subscription() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [currentPlan, setCurrentPlan] = useState('free');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        setCurrentPlan(userData.subscription_plan || 'free');
      } catch (e) {}
    };
    loadUser();
  }, []);

  const handleSubscribe = (planId) => {
    // In a real app, this would integrate with a payment provider
    console.log('Subscribe to:', planId);
  };

  const plans = getPlans(t);

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              {t('chooseYourPlan')}
            </h1>
            <p className="text-zinc-400 text-lg">
              {t('unlockFullPotential')}
            </p>
          </motion.div>
        </div>

        {/* Current Plan Badge */}
        {user && currentPlan !== 'free' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <Badge className="bg-emerald-600 text-white px-4 py-2 text-sm">
              {t('youreCurrentlyOn')} {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} {t('plan')}
            </Badge>
          </motion.div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, index) => {
            const Icon = plan.icon;
            const isCurrentPlan = currentPlan === plan.id;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center">
                    <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-1">
                      {t('mostPopular')}
                    </Badge>
                  </div>
                )}

                <Card 
                  className={cn(
                    "h-full border-2 transition-all",
                    plan.popular 
                      ? "border-emerald-500 bg-zinc-900" 
                      : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700",
                    isCurrentPlan && "ring-2 ring-emerald-500"
                  )}
                >
                  <CardHeader>
                    <div className={cn(
                      "w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4",
                      plan.color
                    )}>
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    
                    <CardTitle className="text-white text-2xl">{plan.name}</CardTitle>
                    <CardDescription className="text-zinc-400">
                      <span className="text-4xl font-bold text-white">{plan.price}</span>
                      <span className="text-zinc-500 ml-2">{plan.period}</span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className={cn(
                            "rounded-full p-1 mt-0.5",
                            feature.included ? "bg-emerald-500/20" : "bg-zinc-800"
                          )}>
                            <Check className={cn(
                              "h-3 w-3",
                              feature.included ? "text-emerald-400" : "text-zinc-600"
                            )} />
                          </div>
                          <span className={cn(
                            "text-sm",
                            feature.included ? "text-zinc-300" : "text-zinc-600"
                          )}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={isCurrentPlan}
                      className={cn(
                        "w-full",
                        plan.popular
                          ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                          : "bg-zinc-800 hover:bg-zinc-700 text-white"
                      )}
                    >
                      {isCurrentPlan ? t('currentPlan') : plan.id === 'free' ? t('currentPlan') : t('upgradeNow')}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-16 text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-4">{t('frequentlyAskedQuestions')}</h2>
          <div className="max-w-2xl mx-auto space-y-4 text-left">
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="pt-6">
                <h3 className="text-white font-semibold mb-2">{t('canICancelAnytime')}</h3>
                <p className="text-zinc-400 text-sm">
                  {t('cancelAnytimeAnswer')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="pt-6">
                <h3 className="text-white font-semibold mb-2">{t('whatPaymentMethods')}</h3>
                <p className="text-zinc-400 text-sm">
                  {t('paymentMethodsAnswer')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="pt-6">
                <h3 className="text-white font-semibold mb-2">{t('isThereFreeTrial')}</h3>
                <p className="text-zinc-400 text-sm">
                  {t('freeTrialAnswer')}
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}