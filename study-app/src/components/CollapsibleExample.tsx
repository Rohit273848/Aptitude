import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KaTeXMath } from './KaTeXMath';
import { ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { EDITORIAL_EASE } from './landing/motion';

export interface Step {
  title: string;
  math?: string;
  explanation?: string;
}

export interface CollapsibleExampleProps {
  id?: string;
  tag?: string;
  title: string;
  question: string;
  steps: Step[];
  finalAnswer: string;
  isExpanded?: boolean;
  forceOpen?: boolean;
}

export const CollapsibleExample: React.FC<CollapsibleExampleProps> = ({
  tag = 'Worked Example',
  title,
  question,
  steps,
  finalAnswer,
  isExpanded = false,
  forceOpen
}) => {
  const effectiveExpanded = forceOpen ?? isExpanded;
  const [isOpen, setIsOpen] = useState(effectiveExpanded);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setIsOpen(effectiveExpanded);
  }, [effectiveExpanded]);

  return (
    <div
      className="worked-example-box"
      id={`example-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
    >
      <div
        className="worked-example-header"
        onClick={() => setIsOpen(prev => !prev)}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(prev => !prev);
          }
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.4rem',
            gap: '0.5rem'
          }}
        >
          <span className="worked-example-tag">{tag}</span>
          <button
            type="button"
            className="pf-tool-btn"
            onClick={e => {
              e.stopPropagation();
              setIsOpen(prev => !prev);
            }}
            aria-expanded={isOpen}
            style={{ height: '26px', fontSize: '0.73rem' }}
          >
            {isOpen ? (
              <>
                <span>Hide Solution</span>
                <ChevronUp size={13} />
              </>
            ) : (
              <>
                <span>Show Solution</span>
                <ChevronDown size={13} />
              </>
            )}
          </button>
        </div>

        <h4
          style={{
            fontSize: '1.02rem',
            color: 'var(--text-main)',
            marginBottom: '0.45rem',
            fontWeight: 650
          }}
        >
          {title}
        </h4>

        <div className="worked-example-question">{question}</div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            className="worked-solution-drawer"
            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ overflow: 'hidden' }}
          >
            {steps.map((step, idx) => (
              <div key={idx} className="solution-step-item">
                <div className="step-label">{step.title}</div>
                {step.explanation && (
                  <p
                    style={{
                      fontSize: '0.93rem',
                      color: 'var(--text-body)',
                      marginBottom: '0.45rem',
                      lineHeight: 1.65
                    }}
                  >
                    {step.explanation}
                  </p>
                )}
                {step.math && <KaTeXMath math={step.math} block />}
              </div>
            ))}

            <div className="final-answer-pill">
              <CheckCircle size={15} />
              <span>Final Answer: {finalAnswer}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
