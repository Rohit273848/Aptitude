import React from 'react';
import { Link } from 'react-router-dom';
import { PlatformStatsSummary } from '../../data/landingData';

interface LandingFooterProps {
  stats: PlatformStatsSummary;
  onScrollToSection: (sectionId: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  stats,
  onScrollToSection
}) => {
  return (
    <footer className="lp-footer" role="contentinfo">
      <div className="lp-container">
        <div className="lp-footer-grid">
          {/* Platform Identity */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <Link
              to="/"
              className="lp-brand"
              onClick={e => {
                e.preventDefault();
                onScrollToSection('hero');
              }}
            >
              <span className="lp-brand-mark" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 1.5L14 4.8V11.2L8 14.5L2 11.2V4.8L8 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle cx="8" cy="8" r="2" fill="#8B5CF6" />
                </svg>
              </span>
              <span>ReadyForPlac</span>
            </Link>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.6, color: '#737373', maxWidth: '32ch' }}>
              A structured placement preparation platform uniting quantitative aptitude,
              DSA, system design, DevOps, and relational SQL in one workspace.
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <div className="lp-footer-heading">Navigation</div>
            <ul className="lp-footer-list">
              <li>
                <button type="button" className="lp-footer-link" onClick={() => onScrollToSection('hero')}>
                  Home
                </button>
              </li>
              <li>
                <button type="button" className="lp-footer-link" onClick={() => onScrollToSection('learning-ecosystem')}>
                  Learning Paths
                </button>
              </li>
              <li>
                <button type="button" className="lp-footer-link" onClick={() => onScrollToSection('curriculum-explorer')}>
                  Curriculum Explorer
                </button>
              </li>
              <li>
                <button type="button" className="lp-footer-link" onClick={() => onScrollToSection('technical-prep')}>
                  DSA Visualizer
                </button>
              </li>
              <li>
                <Link to="/platform" className="lp-footer-link">
                  Study Workspace
                </Link>
              </li>
            </ul>
          </div>

          {/* Learning Categories */}
          <div>
            <div className="lp-footer-heading">Learning Categories</div>
            <ul className="lp-footer-list">
              <li>
                <Link to="/aptitude/percentages" className="lp-footer-link">
                  Numerical Ability
                </Link>
              </li>
              <li>
                <Link to="/dsa/trees-introduction" className="lp-footer-link">
                  Data Structures &amp; Algorithms
                </Link>
              </li>
              <li>
                <Link to="/system-design/foundations" className="lp-footer-link">
                  System Design (HLD)
                </Link>
              </li>
              <li>
                <Link to="/devops/docker" className="lp-footer-link">
                  DevOps &amp; Containers
                </Link>
              </li>
              <li>
                <button type="button" className="lp-footer-link" onClick={() => onScrollToSection('curriculum-explorer')}>
                  SQL &amp; Databases (Planned)
                </button>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <div className="lp-footer-heading">Live Study Modules</div>
            <ul className="lp-footer-list">
              <li>
                <Link to="/aptitude/number-system-lcm-hcf" className="lp-footer-link">
                  Number System &amp; LCM/HCF
                </Link>
              </li>
              <li>
                <Link to="/aptitude/work-and-time" className="lp-footer-link">
                  Work, Time &amp; Pipes
                </Link>
              </li>
              <li>
                <Link to="/dsa/binary-search-trees" className="lp-footer-link">
                  Binary Search Trees
                </Link>
              </li>
              <li>
                <Link to="/dsa/greedy-algorithms" className="lp-footer-link">
                  Greedy Algorithms
                </Link>
              </li>
              <li>
                <Link to="/platform" className="lp-footer-link">
                  Full Student Index ({stats.readyTopicsCount} pages)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="lp-footer-bottom">
          <span>&copy; {new Date().getFullYear()} ReadyForPlac. Built for focused placement preparation.</span>
          <span className="lp-mono" style={{ fontSize: '0.73rem' }}>
            {stats.readyTopicsCount} live study guides &middot; {stats.totalTopics} syllabus topics
          </span>
        </div>
      </div>
    </footer>
  );
};
