import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { IPhoneFrame } from './components/IPhoneFrame';
import { TabBar } from './components/TabBar';
import { PrototypeFeedbackSheet } from './components/PrototypeFeedbackSheet';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeHubScreen } from './screens/HomeHubScreen';
import { CaptureScreen } from './screens/CaptureScreen';
import { LightRetouchScreen } from './screens/LightRetouchScreen';
import { ProRetouchScreen } from './screens/ProRetouchScreen';
import { MensRetouchScreen } from './screens/MensRetouchScreen';
import { BeginnerCaptureScreen } from './screens/BeginnerCaptureScreen';
import { GroupRetouchScreen } from './screens/GroupRetouchScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { AlbumScreen } from './screens/AlbumScreen';
import { TemplateShareScreen } from './screens/TemplateShareScreen';
import { ExportScreen } from './screens/ExportScreen';
import { ProSubscriptionScreen } from './screens/ProSubscriptionScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import {
  FeedbackModalState,
  OnboardingStyleId,
  StackRoute,
  TabId,
} from './types/prototype';

const IOS_SPRING = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
};

const ROUTE_LABELS: Record<StackRoute['id'], string> = {
  capture: '智能情境拍摄页',
  'light-retouch': '自然质感轻修页',
  'pro-retouch': '专业细节精修页',
  'mens-retouch': '男士自然提亮微调页',
  'beginner-capture': '极简亲子新手模式',
  'group-retouch': '多人合照分人美颜页',
  'template-share': '一键套版与直享页',
  export: '导出与一键直享页',
  pro: 'Pro 会员订阅页',
};

const TAB_LABELS: Record<TabId, string> = {
  home: '首页导航中心',
  recipes: '风格配方与社区页',
  album: '智能相册页',
  profile: '我的与偏好设置',
};

export function App() {
  // Global single-use onboarding state (defaults to false; once true, never returns to Page 1 inside app)
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [preferredStyle, setPreferredStyle] = useState<OnboardingStyleId>('natural');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [stack, setStack] = useState<StackRoute[]>([]);
  const [feedback, setFeedback] = useState<FeedbackModalState>({
    open: false,
    title: '',
    description: '',
  });

  const showFeedback = (title: string, description: string) => {
    setFeedback({ open: true, title, description });
  };

  const pushRoute = (route: StackRoute) => {
    setStack((prev) => [...prev, route]);
  };

  const popRoute = () => {
    setStack((prev) => prev.slice(0, -1));
  };

  // Strictly returns to Page 2 (Home Hub), never back to Page 1
  const goToRootHome = () => {
    setStack([]);
    setActiveTab('home');
  };

  const openAlbumTab = () => {
    setStack([]);
    setActiveTab('album');
  };

  const completeOnboarding = () => {
    setHasCompletedOnboarding(true);
    setActiveTab('home');
    setStack([]);
  };

  const resetDemo = () => {
    setStack([]);
    setActiveTab('home');
    setHasCompletedOnboarding(false);
  };

  const topRoute = stack.length > 0 ? stack[stack.length - 1] : null;
  const currentLabel = !hasCompletedOnboarding
    ? '首次启动偏好引导页'
    : topRoute
    ? ROUTE_LABELS[topRoute.id]
    : TAB_LABELS[activeTab];

  return (
    <MotionConfig reducedMotion="user">
      <IPhoneFrame
        hasCompletedOnboarding={hasCompletedOnboarding}
        onResetDemo={resetDemo}
        currentRouteLabel={currentLabel}
      >
      <AnimatePresence mode="wait">
        {!hasCompletedOnboarding ? (
          <motion.div
            key="onboarding-root"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            <OnboardingScreen
              selectedStyle={preferredStyle}
              onSelectStyle={setPreferredStyle}
              onComplete={completeOnboarding}
              onShowFeedback={showFeedback}
            />
          </motion.div>
        ) : (
          <motion.div
            key="main-app-root"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full w-full overflow-hidden bg-[#121212]"
          >
            {/* Base Tab Root Layer (dimmed & slightly recessed when a stack page is pushed) */}
            <motion.div
              animate={{
                scale: stack.length > 0 ? 0.96 : 1,
                filter: stack.length > 0 ? 'brightness(0.62)' : 'brightness(1)',
              }}
              transition={IOS_SPRING}
              className="relative h-full w-full origin-center"
            >
              {/* Cross-fade Tab Content (200ms) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="h-full w-full"
                >
                  {activeTab === 'home' && (
                    <HomeHubScreen
                      preferredStyle={preferredStyle}
                      onPush={pushRoute}
                      onShowFeedback={showFeedback}
                    />
                  )}
                  {activeTab === 'recipes' && (
                    <RecipesScreen
                      onPush={pushRoute}
                      onShowFeedback={showFeedback}
                    />
                  )}
                  {activeTab === 'album' && (
                    <AlbumScreen
                      onPush={pushRoute}
                      onShowFeedback={showFeedback}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileScreen
                      preferredStyle={preferredStyle}
                      onChangePreferredStyle={setPreferredStyle}
                      onPush={pushRoute}
                      onShowFeedback={showFeedback}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Fixed Frosted Glass Bottom Tab Bar */}
              <TabBar activeTab={activeTab} onSelectTab={setActiveTab} />
            </motion.div>

            {/* Standard iOS Hierarchy Push Stack (Slide from right with spring + edge shadow) */}
            <AnimatePresence>
              {stack.map((route, idx) => {
                const isTop = idx === stack.length - 1;
                const isModalUp = route.id === 'pro';
                return (
                  <motion.div
                    key={`${route.id}-${idx}`}
                    initial={isModalUp ? { y: '100%' } : { x: '100%' }}
                    animate={
                      isModalUp
                        ? { y: 0, filter: isTop ? 'brightness(1)' : 'brightness(0.7)' }
                        : {
                            x: 0,
                            scale: isTop ? 1 : 0.96,
                            filter: isTop ? 'brightness(1)' : 'brightness(0.65)',
                          }
                    }
                    exit={isModalUp ? { y: '100%' } : { x: '100%' }}
                    transition={IOS_SPRING}
                    style={{ zIndex: 35 + idx }}
                    className="absolute inset-0 overflow-hidden bg-[#121212] shadow-[-14px_0_32px_rgba(0,0,0,0.65)]"
                  >
                    {/* Left-edge iOS transition dim overlay */}
                    {!isModalUp && (
                      <div className="pointer-events-none absolute inset-y-0 left-0 z-50 w-[12px] bg-gradient-to-r from-black/25 to-transparent" />
                    )}

                    {route.id === 'capture' && (
                      <CaptureScreen
                        initialSceneDrawer={route.openSceneDrawer}
                        onBack={popRoute}
                        onPush={pushRoute}
                        onOpenAlbum={openAlbumTab}
                      />
                    )}
                    {route.id === 'light-retouch' && (
                      <LightRetouchScreen onBack={popRoute} onPush={pushRoute} />
                    )}
                    {route.id === 'pro-retouch' && (
                      <ProRetouchScreen
                        onBack={popRoute}
                        onPush={pushRoute}
                        onShowFeedback={showFeedback}
                      />
                    )}
                    {route.id === 'mens-retouch' && (
                      <MensRetouchScreen onBack={popRoute} onPush={pushRoute} />
                    )}
                    {route.id === 'beginner-capture' && (
                      <BeginnerCaptureScreen
                        onBack={popRoute}
                        onPush={pushRoute}
                        onOpenAlbum={openAlbumTab}
                        onShowFeedback={showFeedback}
                      />
                    )}
                    {route.id === 'group-retouch' && (
                      <GroupRetouchScreen onBack={popRoute} onPush={pushRoute} />
                    )}
                    {route.id === 'template-share' && (
                      <TemplateShareScreen
                        initialTemplate={route.initialTemplate}
                        photoUrl={route.photoUrl}
                        onBack={popRoute}
                        onPush={pushRoute}
                        onShowFeedback={showFeedback}
                      />
                    )}
                    {route.id === 'export' && (
                      <ExportScreen
                        photoUrl={route.photoUrl}
                        onBack={popRoute}
                        onGoHome={goToRootHome}
                        onContinueShooting={() => {
                          setStack([{ id: 'capture' }]);
                        }}
                        onShowFeedback={showFeedback}
                      />
                    )}
                    {route.id === 'pro' && (
                      <ProSubscriptionScreen
                        onClose={popRoute}
                        onShowFeedback={showFeedback}
                      />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Prototype Feedback Sheet (Figma 34:10) */}
      <PrototypeFeedbackSheet
        modal={feedback}
        onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
      />
      </IPhoneFrame>
    </MotionConfig>
  );
}

export default App;
