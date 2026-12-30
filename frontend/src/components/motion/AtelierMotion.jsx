import { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

export const ATELIER_EASE = [0.22, 1, 0.36, 1];

export const ATELIER_TRANSITION = {
  duration: 0.75,
  ease: ATELIER_EASE,
};

/**
 * Plays a short, refined curtain & wordmark introduction once per browser session.
 * Respects prefers-reduced-motion.
 */
export function CinematicIntro({ onComplete }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('atelier_intro_seen');
  });

  useEffect(() => {
    if (!visible || prefersReduced) {
      sessionStorage.setItem('atelier_intro_seen', '1');
      setVisible(false);
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      sessionStorage.setItem('atelier_intro_seen', '1');
      setVisible(false);
      onComplete?.();
    }, 1550);

    return () => clearTimeout(timer);
  }, [visible, prefersReduced, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.85, ease: ATELIER_EASE }}
          className="fixed inset-0 z-[100] bg-obsidian text-ivory flex flex-col items-center justify-center pointer-events-auto"
          aria-hidden="true"
        >
          <div className="overflow-hidden">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, ease: ATELIER_EASE }}
              className="font-serif text-4xl sm:text-6xl tracking-[0.42em] pl-[0.42em] font-normal"
            >
              ATELIER
            </motion.div>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="mt-4 text-[10px] uppercase tracking-[0.35em] text-sand"
          >
            Colombo • Quiet Luxury
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Editorial masked text reveal on scroll or mount.
 */
export function RevealText({ children, delay = 0, className = '', as = 'div' }) {
  const Component = motion[as] || motion.div;
  return (
    <div className={`overflow-hidden ${className}`}>
      <Component
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.75, delay, ease: ATELIER_EASE }}
      >
        {children}
      </Component>
    </div>
  );
}

/**
 * Smooth editorial fade-up block.
 */
export function RevealBlock({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: ATELIER_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial image reveal with subtle clip/scale settle.
 */
export function RevealImage({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.05 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.95, delay, ease: ATELIER_EASE }}
      className={`overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle scroll-linked parallax container.
 */
export function ParallaxFrame({ children, offset = 40, className = '' }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={prefersReduced ? undefined : { y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Subtle magnetic button interaction for desktop pointers.
 */
export function MagneticButton({ children, className = '', onClick, type = 'button', ...props }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    setPos({ x, y });
  };

  const handleMouseLeave = () => setPos({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.4 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/**
 * Route page transition wrapper.
 */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: ATELIER_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated numeric counter for Admin KPIs.
 */
export function AnimatedCounter({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const target = Number(value || 0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 700;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-LK')}
      {suffix}
    </span>
  );
}
