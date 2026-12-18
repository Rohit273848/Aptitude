import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  strength?: number;
  to?: string;
  asAnchor?: boolean;
  href?: string;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  strength = 0.22,
  to,
  asAnchor = false,
  href,
  ariaLabel
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);

    setOffset({
      x: Math.max(-8, Math.min(8, dx * strength)),
      y: Math.max(-6, Math.min(6, dy * strength))
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 22, mass: 0.5 }}
      style={{ display: 'inline-block' }}
    >
      {to ? (
        <Link to={to} className={className} onClick={onClick} aria-label={ariaLabel}>
          {children}
        </Link>
      ) : asAnchor && href ? (
        <a href={href} className={className} onClick={onClick} aria-label={ariaLabel}>
          {children}
        </a>
      ) : (
        <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
          {children}
        </button>
      )}
    </motion.div>
  );
};
