'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/auth';

const COLOR_START = '#F8F8F8';
const COLOR_END = '#FFE13D';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');

  const num = parseInt(clean, 16);

  return [
    (num >> 16) & 255,
    (num >> 8) & 255,
    num & 255,
  ];
}

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t);
}

function interpolateColor(
  start: string,
  end: string,
  progress: number
) {
  const startRgb = hexToRgb(start);
  const endRgb = hexToRgb(end);

  const r = lerp(startRgb[0], endRgb[0], progress);
  const g = lerp(startRgb[1], endRgb[1], progress);
  const b = lerp(startRgb[2], endRgb[2], progress);

  return `rgb(${r}, ${g}, ${b})`;
}

export default function OpeningPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isCtaHovered, setIsCtaHovered] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    setHasToken(!!getToken());
  }, []);

  const handleRaiseCV = () => {
    if (getToken()) {
      router.push('/dashboard/analyze');
    } else {
      router.push('/login');
    }
  };

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let ticking = false;

    const updateScroll = () => {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(() => {
        const scrollTop = container.scrollTop;

        const transitionDistance =
          container.clientHeight * 0.9;

        const rawProgress =
          scrollTop / transitionDistance;

        const progress = Math.min(
          Math.max(rawProgress, 0),
          1
        );

        const easedProgress =
          progress * progress * (3 - 2 * progress);

        setScrollProgress(easedProgress);

        ticking = false;
      });
    };

    container.addEventListener(
      'scroll',
      updateScroll,
      { passive: true }
    );

    updateScroll();

    return () => {
      container.removeEventListener(
        'scroll',
        updateScroll
      );
    };
  }, []);

  /*
    Background:
    #F8F8F8 → #FFE13D
  */

  const backgroundColor = interpolateColor(
    COLOR_START,
    COLOR_END,
    scrollProgress
  );

  /*
    CTA background:
    #111111 → #F8F8F8
  */

  const ctaBackground = interpolateColor(
    '#111111',
    '#F8F8F8',
    scrollProgress
  );

  /*
    CTA text:
    white → black
  */

  const ctaText = interpolateColor(
    '#FFFFFF',
    '#111111',
    scrollProgress
  );

  return (
    <div
      ref={containerRef}
      className="
        relative
        h-screen
        w-full
        overflow-y-auto
        overflow-x-hidden
      "
      style={{
        backgroundColor,
        transition: 'background-color 80ms linear',
      }}
    >
      {/* =====================================================
          NAVBAR
      ====================================================== */}

      <nav
        className="
          fixed
          top-0
          left-0
          z-50
          w-full
          px-6
          py-5
          sm:px-8
          md:px-10
        "
      >
        <div className="flex items-center justify-between">

          {/* LOGO */}

          <motion.div
            initial={{
              opacity: 0,
              y: -10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Image
              src="/images/logo-main.png"
              alt="RAISEU"
              width={120}
              height={40}
              priority
              className="
                h-auto
                w-[105px]
                sm:w-[120px]
              "
            />
          </motion.div>

          {/* SIGN IN */}

          {!hasToken && (
            <Link href="/login">
              <motion.button
                initial={{
                  opacity: 0,
                  y: -10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.6,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{
                  scale: 1.03,
                }}
                whileTap={{
                  scale: 0.96,
                }}
                className="
                  rounded-full
                  border
                  border-[#111111]
                  bg-transparent
                  px-5
                  py-2.5
                  text-sm
                  font-semibold
                  text-[#111111]
                  transition-all
                  duration-300
                  hover:bg-[#111111]
                  hover:text-[#FFE13D]
                  cursor-pointer
                  sm:px-6
                "
              >
                Sign in
              </motion.button>
            </Link>
          )}
        </div>
      </nav>

      {/* =====================================================
          HERO
      ====================================================== */}

      <main className="relative">

        <section
          className="
            flex
            min-h-screen
            w-full
            flex-col
            items-center
            justify-center
            px-6
            pt-16
            pb-20
          "
        >

          {/* HERO CONTENT */}

          <motion.div
            initial={{
              opacity: 0,
              y: 35,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.9,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              flex
              w-full
              max-w-6xl
              flex-col
              items-center
              text-center
            "
          >

            {/* =================================================
                MAIN HEADING
            ================================================== */}

            <h1
              className="
                flex
                w-full
                flex-col
                items-center
                text-center
                font-bold
                tracking-[-0.045em]
                text-[#1F2022]
              "
              style={{
                fontFamily: '"Nunito", sans-serif',
                fontSize: 'clamp(36px, 7.5vw, 82px)',
                lineHeight: '0.98',
              }}
            >

              {/* FIRST LINE */}

              <span className="block whitespace-normal sm:whitespace-nowrap">
                <span className="inline-block">
                  <span>R</span>
                  <span
                    style={{
                      color: '#FFE13D',
                    }}
                  >
                    AI
                  </span>
                  <span>SE</span>
                </span>
                <span> YOUR CV.</span>
              </span>

              {/* SECOND LINE */}

              <span className="mt-1 block whitespace-normal sm:whitespace-nowrap">
                <span className="inline-block">
                  <span>R</span>
                  <span
                    style={{
                      color: '#FFE13D',
                    }}
                  >
                    AI
                  </span>
                  <span>SE</span>
                </span>
                <span> YOUR CHANCES.</span>
              </span>

            </h1>

            {/* =================================================
                DESCRIPTION
            ================================================== */}

            <motion.p
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
                delay: 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                mt-8
                max-w-[560px]
                px-4
                text-center
                text-base
                leading-relaxed
                text-[#555555]
                sm:text-lg
              "
            >
              Let AI find what's holding your CV back
              and help you present your potential better.
            </motion.p>

            {/* =================================================
                MAIN CTA
            ================================================== */}

            <motion.button
              onClick={handleRaiseCV}
              onMouseEnter={() => setIsCtaHovered(true)}
              onMouseLeave={() => setIsCtaHovered(false)}
              initial={{
                opacity: 0,
                scale: 0.92,
                y: 15,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
                delay: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{
                scale: 1.045,
              }}
              whileTap={{
                scale: 0.96,
              }}
              className="
                group
                mt-9
                flex
                items-center
                justify-center
                gap-2
                rounded-full
                px-7
                py-4
                text-[16px]
                font-semibold
                shadow-sm
                transition-shadow
                duration-300
                hover:shadow-lg
                cursor-pointer
                sm:px-8
              "
              style={{
                backgroundColor: ctaBackground,
                color: isCtaHovered ? '#FFE13D' : ctaText,
              }}
            >
              <span>
                RAISE MY CV
              </span>

              <motion.span
                className="inline-block"
                animate={{
                  y: [0, -3, 0],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <ArrowUp size={18} strokeWidth={2.2} />
              </motion.span>
            </motion.button>

          </motion.div>
        </section>
      </main>
    </div>
  );
}