import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  formatNumericDisplay,
  parseNumericDisplay,
  prefersReducedMotion,
} from '../utils/format';

interface AnimatedNumberProps {
  value: number | string;
  id?: string;
  className?: string;
  suffix?: string;
  active?: boolean;
  scrollTrigger?: boolean;
  delay?: number;
  duration?: number;
  ariaLabel?: string;
}

/**
 * Animates quantitative metrics smoothly from 0 -> target on reveal/scroll,
 * and transitions smoothly from the current value when data/filters update.
 */
export function AnimatedNumber({
  value,
  id,
  className,
  suffix = '',
  active = true,
  scrollTrigger = true,
  delay = 0,
  duration,
  ariaLabel,
}: AnimatedNumberProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const currentValRef = useRef<number>(0);
  const hasEnteredRef = useRef<boolean>(false);

  const spec = useMemo(() => parseNumericDisplay(value, suffix), [value, suffix]);

  const initialDisplayRef = useRef<string | null>(null);
  if (initialDisplayRef.current === null) {
    initialDisplayRef.current = prefersReducedMotion()
      ? spec.formattedTarget
      : formatNumericDisplay(0, spec);
  }

  const computedDuration = useMemo(() => {
    if (typeof duration === 'number') return duration;
    return gsap.utils.clamp(0.85, 1.85, 0.72 + Math.log10(Math.max(1, spec.target)) * 0.48);
  }, [duration, spec.target]);

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el) return;

      if (prefersReducedMotion()) {
        currentValRef.current = spec.target;
        hasEnteredRef.current = true;
        el.textContent = spec.formattedTarget;
        return;
      }

      if (!active) {
        currentValRef.current = 0;
        el.textContent = formatNumericDisplay(0, spec);
        return;
      }

      if (!hasEnteredRef.current) {
        const counter = { val: 0 };
        el.textContent = formatNumericDisplay(0, spec);

        const tweenVars: gsap.TweenVars = {
          val: spec.target,
          duration: computedDuration,
          delay,
          ease: 'power2.out',
          onUpdate: () => {
            hasEnteredRef.current = true;
            currentValRef.current = counter.val;
            el.textContent = formatNumericDisplay(counter.val, spec);
          },
          onComplete: () => {
            hasEnteredRef.current = true;
            currentValRef.current = spec.target;
            el.textContent = spec.formattedTarget;
          },
        };

        if (scrollTrigger) {
          tweenVars.scrollTrigger = {
            trigger: el,
            start: 'top 92%',
            once: true,
            onEnter: () => {
              hasEnteredRef.current = true;
            },
          };
        } else {
          hasEnteredRef.current = true;
        }

        gsap.to(counter, tweenVars);
        return;
      }

      if (Math.abs(currentValRef.current - spec.target) < 0.001) {
        el.textContent = spec.formattedTarget;
        return;
      }

      const counter = { val: currentValRef.current };
      gsap.to(counter, {
        val: spec.target,
        duration: Math.min(0.8, computedDuration),
        ease: 'power2.out',
        onUpdate: () => {
          currentValRef.current = counter.val;
          el.textContent = formatNumericDisplay(counter.val, spec);
        },
        onComplete: () => {
          currentValRef.current = spec.target;
          el.textContent = spec.formattedTarget;
        },
      });
    },
    {
      scope: elRef,
      dependencies: [active, spec.target, spec.formattedTarget, scrollTrigger, delay, computedDuration],
      revertOnUpdate: true,
    }
  );

  return (
    <span
      ref={elRef}
      id={id}
      className={className ? `tabular-num ${className}` : 'tabular-num'}
      data-count-final={spec.formattedTarget}
      aria-label={ariaLabel ?? spec.formattedTarget}
    >
      {initialDisplayRef.current}
    </span>
  );
}
