import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'framer-motion';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { LearningEcosystemSection } from '../components/landing/LearningEcosystemSection';
import { getNextRecommendedTopicPath, getPlatformSummary } from '../data/landingData';
import { getAllTopics } from '../data/syllabusData';
import '../styles/landing.css';

const CurriculumExplorerSection = lazy(() =>
  import('../components/landing/CurriculumExplorerSection').then(m => ({
    default: m.CurriculumExplorerSection
  }))
);
const MaterialExperienceSection = lazy(() =>
  import('../components/landing/MaterialExperienceSection').then(m => ({
    default: m.MaterialExperienceSection
  }))
);
const TechnicalPrepSection = lazy(() =>
  import('../components/landing/TechnicalPrepSection').then(m => ({
    default: m.TechnicalPrepSection
  }))
);
const SystemDesignDevOpsSection = lazy(() =>
  import('../components/landing/SystemDesignDevOpsSection').then(m => ({
    default: m.SystemDesignDevOpsSection
  }))
);
const FutureFeaturesSection = lazy(() =>
  import('../components/landing/FutureFeaturesSection').then(m => ({
    default: m.FutureFeaturesSection
  }))
);
const FinalCTASection = lazy(() =>
  import('../components/landing/FinalCTASection').then(m => ({
    default: m.FinalCTASection
  }))
);
const LandingFooter = lazy(() =>
  import('../components/landing/LandingFooter').then(m => ({
    default: m.LandingFooter
  }))
);

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  completedTopics: string[];
}

const SECTION_IDS = [
  'hero',
  'learning-ecosystem',
  'curriculum-explorer',
  'learning-material',
  'technical-prep',
  'system-design-devops',
  'future-features'
];

export const LandingPage: React.FC<LandingPageProps> = ({ completedTopics }) => {
  const location = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');

  const stats = useMemo(() => getPlatformSummary(), []);
  const getStartedPath = useMemo(
    () => getNextRecommendedTopicPath(completedTopics),
    [completedTopics]
  );

  const completedReadyCount = useMemo(() => {
    const readyIds = new Set(
      getAllTopics()
        .filter(item => item.topic.status === 'ready')
        .map(item => item.topic.id)
    );
    return completedTopics.filter(id => readyIds.has(id)).length;
  }, [completedTopics]);

  // Scope dark #090909 document canvas & clip overflow while LandingPage is mounted
  useEffect(() => {
    document.documentElement.classList.add('lp-html-active');
    document.body.classList.add('lp-body-active');
    return () => {
      document.documentElement.classList.remove('lp-html-active');
      document.body.classList.remove('lp-body-active');
    };
  }, []);

  // Lenis smooth scrolling + GSAP ScrollTrigger sync (disabled under prefers-reduced-motion)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Track active navigation section while scrolling
  useEffect(() => {
    const updateActive = () => {
      const scrollMid = window.scrollY + 180;
      let current = 'hero';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMid) {
          current = id;
        }
      }
      // Map sub-sections back to navbar anchors
      if (current === 'learning-material') current = 'curriculum-explorer';
      if (current === 'system-design-devops') current = 'technical-prep';
      setActiveSection(current);
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const scrollToSection = useCallback((sectionId: string, attempt = 0) => {
    const el = document.getElementById(sectionId);
    if (!el) {
      if (attempt < 6) {
        window.setTimeout(() => scrollToSection(sectionId, attempt + 1), 80);
      }
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -56 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Support hash navigation from study pages (e.g. /#learning-ecosystem)
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      scrollToSection(id);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.hash, scrollToSection]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="lp-root">
        <LandingNavbar
          activeSection={activeSection}
          onScrollToSection={scrollToSection}
          getStartedPath={getStartedPath}
        />

        <main role="main">
          <HeroSection
            stats={stats}
            completedReadyCount={completedReadyCount}
            onExplorePaths={() => scrollToSection('learning-ecosystem')}
          />

          <LearningEcosystemSection completedTopics={completedTopics} />

          <Suspense
            fallback={
              <div style={{ minHeight: '320px', background: '#090909' }} aria-hidden="true" />
            }
          >
            <CurriculumExplorerSection />
            <MaterialExperienceSection />
            <TechnicalPrepSection />
            <SystemDesignDevOpsSection />
            <FutureFeaturesSection />
            <FinalCTASection getStartedPath={getStartedPath} />
            <LandingFooter stats={stats} onScrollToSection={scrollToSection} />
          </Suspense>
        </main>
      </div>
    </MotionConfig>
  );
};
