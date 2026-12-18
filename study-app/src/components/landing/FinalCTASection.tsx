import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { MagneticButton } from './MagneticButton';
import { SECTION_VIEWPORT, fadeUpVariants } from './motion';

gsap.registerPlugin(ScrollTrigger);

interface FinalCTASectionProps {
  getStartedPath: string;
}

export const FinalCTASection: React.FC<FinalCTASectionProps> = ({ getStartedPath }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const horizonRef = useRef<SVGSVGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !horizonRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        horizonRef.current,
        { scale: 0.94, opacity: 0.35 },
        {
          scale: 1.03,
          opacity: 0.85,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'center center',
            scrub: 0.6
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="final-cta"
      ref={sectionRef}
      className="lp-final-cta"
      aria-labelledby="final-cta-heading"
    >
      {/* Subtle architectural horizon curves */}
      <svg
        ref={horizonRef}
        viewBox="0 0 1200 420"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '-120px',
          transform: 'translateX(-50%)',
          width: 'min(1200px, 120vw)',
          height: 'auto',
          pointerEvents: 'none',
          zIndex: 1
        }}
      >
        <ellipse
          cx="600"
          cy="380"
          rx="540"
          ry="240"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <ellipse
          cx="600"
          cy="380"
          rx="410"
          ry="170"
          fill="none"
          stroke="rgba(139,92,246,0.16)"
          strokeWidth="1"
        />
      </svg>

      <div className="lp-container">
        <motion.div
          className="lp-final-cta-inner"
          variants={fadeUpVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <div className="lp-eyebrow">
            <span className="lp-eyebrow-rule" aria-hidden="true" />
            <span>Begin Studying</span>
            <span className="lp-eyebrow-rule" aria-hidden="true" />
          </div>

          <h2 id="final-cta-heading" className="lp-final-cta-title">
            Your next opportunity starts with what you prepare today.
          </h2>

          <p className="lp-section-desc" style={{ maxWidth: '46ch' }}>
            Build your fundamentals. Strengthen your technical skills. Prepare with direction.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
            <MagneticButton to="/platform" className="lp-btn-primary">
              <span>Start Exploring</span>
              <ArrowRight size={15} aria-hidden="true" />
            </MagneticButton>

            <Link to={getStartedPath} className="lp-btn-secondary">
              <span>Jump to First Lesson</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
