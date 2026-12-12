import { useCallback, useEffect, useRef, useState } from 'react';
import type { SectionId } from '../types/dashboard';

interface ProgrammaticScrollLock {
  targetId: SectionId;
  targetY: number;
  timerId: number | null;
}

function getStickyHeaderHeight(): number {
  const header = document.querySelector('header');
  if (!header) return 112;

  let height = header.getBoundingClientRect().height;
  const mobileDrawer = document.getElementById('mobile-section-nav');
  if (mobileDrawer) {
    height -= mobileDrawer.getBoundingClientRect().height;
  }

  return Math.max(56, Math.round(height));
}

function resolveSectionAtScrollPosition(sectionIds: readonly SectionId[]): SectionId | null {
  if (sectionIds.length === 0) return null;

  if (window.scrollY <= 16) {
    return sectionIds[0];
  }

  const maxScrollY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  if (maxScrollY > 0 && window.scrollY >= maxScrollY - 12) {
    return sectionIds[sectionIds.length - 1];
  }

  const activationLine = getStickyHeaderHeight() + 36;
  let currentId: SectionId = sectionIds[0];

  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (!el) continue;

    const top = el.getBoundingClientRect().top;
    if (top <= activationLine) {
      currentId = id;
    } else {
      break;
    }
  }

  return currentId;
}

export function useScrollSpy(
  sectionIds: readonly SectionId[],
  defaultSection: SectionId = 'overview'
) {
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    if (typeof window !== 'undefined') {
      const hashId = window.location.hash.replace(/^#/, '') as SectionId;
      if (sectionIds.includes(hashId)) {
        return hashId;
      }
    }
    return defaultSection;
  });

  const sectionIdsRef = useRef<readonly SectionId[]>(sectionIds);
  sectionIdsRef.current = sectionIds;

  const lockRef = useRef<ProgrammaticScrollLock | null>(null);
  const settledScrollYRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const clearProgrammaticLock = useCallback((recordSettledPosition: boolean) => {
    const lock = lockRef.current;
    if (!lock) return;

    if (lock.timerId !== null) {
      window.clearTimeout(lock.timerId);
    }

    lockRef.current = null;
    if (recordSettledPosition) {
      settledScrollYRef.current = window.scrollY;
    }
  }, []);

  const syncActiveSectionFromViewport = useCallback(() => {
    if (lockRef.current) {
      if (Math.abs(window.scrollY - lockRef.current.targetY) <= 2) {
        clearProgrammaticLock(true);
      }
      return;
    }

    if (settledScrollYRef.current !== null) {
      if (Math.abs(window.scrollY - settledScrollYRef.current) <= 4) {
        return;
      }
      settledScrollYRef.current = null;
    }

    const resolved = resolveSectionAtScrollPosition(sectionIdsRef.current);
    if (!resolved) return;

    setActiveSection((prev) => (prev === resolved ? prev : resolved));
  }, [clearProgrammaticLock]);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const scheduleSync = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        syncActiveSectionFromViewport();
      });
    };

    const observer = new IntersectionObserver(
      () => {
        if (lockRef.current) return;
        scheduleSync();
      },
      {
        rootMargin: '-12% 0px -65% 0px',
        threshold: [0, 0.1, 0.25],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollEnd = () => {
      if (lockRef.current) {
        clearProgrammaticLock(true);
      }
    };

    const handleUserInputInterrupt = () => {
      if (lockRef.current) {
        clearProgrammaticLock(false);
        scheduleSync();
      } else {
        settledScrollYRef.current = null;
      }
    };

    const handleKeyInterrupt = (event: KeyboardEvent) => {
      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'PageUp' ||
        event.key === 'PageDown' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        event.key === ' '
      ) {
        handleUserInputInterrupt();
      }
    };

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('scrollend', handleScrollEnd, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.addEventListener('wheel', handleUserInputInterrupt, { passive: true });
    window.addEventListener('touchstart', handleUserInputInterrupt, { passive: true });
    window.addEventListener('keydown', handleKeyInterrupt, { passive: true });

    // Initial sync when mounting (respects hash if already scrolled)
    if (!lockRef.current && window.scrollY > 16) {
      syncActiveSectionFromViewport();
    }

    return () => {
      observer.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      clearProgrammaticLock(false);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('scrollend', handleScrollEnd);
      window.removeEventListener('resize', scheduleSync);
      window.removeEventListener('wheel', handleUserInputInterrupt);
      window.removeEventListener('touchstart', handleUserInputInterrupt);
      window.removeEventListener('keydown', handleKeyInterrupt);
    };
  }, [sectionIds, clearProgrammaticLock, syncActiveSectionFromViewport]);

  const scrollToSection = useCallback(
    (id: SectionId) => {
      const element = document.getElementById(id);
      if (!element) return;

      // Cancel any in-flight programmatic scroll lock before starting a new one
      clearProgrammaticLock(false);
      settledScrollYRef.current = null;

      // Immediately update active section as the single source of truth
      setActiveSection((prev) => (prev === id ? prev : id));

      const headerOffset = getStickyHeaderHeight() + 16;
      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawTop = window.scrollY + element.getBoundingClientRect().top - headerOffset;
      const targetY = Math.max(0, Math.min(maxScrollY, Math.round(rawTop)));

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const distance = Math.abs(window.scrollY - targetY);
      if (distance <= 2 || prefersReducedMotion) {
        if (distance > 0) {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        }
        settledScrollYRef.current = targetY;
      } else {
        const timeoutMs = Math.min(1200, Math.max(450, Math.round(distance * 0.45)));
        const timerId = window.setTimeout(() => {
          if (lockRef.current?.targetId === id) {
            clearProgrammaticLock(true);
          }
        }, timeoutMs);

        lockRef.current = {
          targetId: id,
          targetY,
          timerId,
        };

        window.scrollTo({
          top: targetY,
          behavior: 'smooth',
        });
      }

      if (window.history?.replaceState) {
        window.history.replaceState(null, '', `#${id}`);
      }
    },
    [clearProgrammaticLock]
  );

  return { activeSection, scrollToSection };
}
