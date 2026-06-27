'use client';

import Image from 'next/image';
import Link from 'next/link';
import { BlogModalContentClient } from '@/components/BlogModalContentClient';
import { MusicPlayer } from '@/components/MusicPlayer';
import { MagneticButton } from '@/components/MagneticButton';
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SimpleModal } from '@/components/ui/simple-modal';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { EMAIL, SOCIAL_LINKS, PROJECTS, BLOGS } from './data';
import { CONFIG } from './toggle/config';

const VARIANTS_CONTAINER = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};
const VARIANTS_SECTION = {
  hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};
const TRANSITION_SECTION = { duration: 0.3 };

export default function Personal() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMusicPlayerOpen, setIsMusicPlayerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(CONFIG.showLoadingAnimation);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('modal') === 'open') setIsModalOpen(true);
  }, []);

  React.useEffect(() => {
    if (sessionStorage.getItem('skipLoadingAnimation') === 'true') {
      sessionStorage.removeItem('skipLoadingAnimation');
      setIsLoading(false);
      return;
    }
    const entries = performance.getEntriesByType('navigation');
    if (entries.length > 0) {
      const nav = entries[0] as PerformanceNavigationTiming;
      if (nav.type === 'back_forward') {
        const ref = document.referrer;
        if (ref.includes('/2fa') || ref.includes('/blog')) { setIsLoading(false); return; }
      }
    }
  }, []);

  if (isLoading) return <LoadingScreen onComplete={() => setIsLoading(false)} />;

  const filteredProjects = PROJECTS.filter(p => p.link === '/2fa' ? CONFIG.show2FAPage : true);

  const btnClass = "group relative inline-flex shrink-0 items-center gap-[1px] rounded-full bg-zinc-100 px-2 md:px-2.5 py-1 text-xs md:text-sm text-black transition-colors duration-200 hover:bg-zinc-950 hover:text-zinc-50 active:bg-zinc-950 active:text-zinc-50 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:active:bg-zinc-700";

  return (
    <motion.main className="space-y-16 md:space-y-24" variants={VARIANTS_CONTAINER} initial="hidden" animate="visible">
      {/* 介绍 */}
      <motion.section variants={VARIANTS_SECTION} transition={TRANSITION_SECTION}>
        <div className="flex flex-col-reverse gap-4 md:flex-row md:gap-8 md:items-start">
          <div className="flex-1">
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              一只喜欢听歌和玩游戏的小可爱，偶尔琢磨一些有趣的小东西呢～ <br/>{' '}( ´▽`)
              热爱交流，与你互动时会竭尽温柔 <br/>
              甜食爱好者，绝对讨厌苦苦的味道！！！ (´；ω；`) <br/>
            </p>
          </div>
          <div className="shrink-0">
            <Image src="/avatar.jpg" alt="用户头像" width={128} height={128}
              className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover ring-1 ring-zinc-200 dark:ring-zinc-800" />
          </div>
        </div>
      </motion.section>

      {/* 博客 & 音乐入口 */}
      {(CONFIG.showBlogSection || CONFIG.showMusicPlayer) && (
      <motion.section variants={VARIANTS_SECTION} transition={TRANSITION_SECTION}>
        <h3 className="mb-4 md:mb-5 text-base md:text-lg font-medium">📚喵?</h3>
        <div className="flex flex-wrap gap-2 md:gap-3 max-w-4xl">
          {CONFIG.showBlogSection && BLOGS.map((blog) => {
            if (blog.link === '#') {
              if (CONFIG.blogDisplayMode === 'page') {
                return (
                  <Link key={blog.name} href="/blog" onClick={() => sessionStorage.setItem('skipLoadingAnimation', 'true')} className={btnClass}>
                    <span className="font-medium text-sm md:text-base">{blog.name}</span>
                    <LinkArrow />
                  </Link>
                );
              }
              return (
                <MagneticButton key={blog.name} onClick={() => setIsModalOpen(true)} className={btnClass}>
                  <span className="font-medium text-sm md:text-base">{blog.name}</span>
                  <LinkArrow />
                </MagneticButton>
              );
            }
            return (
              <MagneticButton key={blog.name} href={blog.link} className={btnClass}>
                <span className="font-medium text-sm md:text-base">{blog.name}</span>
                <LinkArrow />
              </MagneticButton>
            );
          })}
          {CONFIG.showMusicPlayer && (
            <MagneticButton onClick={() => setIsMusicPlayerOpen(true)} className={btnClass}>
              <span className="font-medium text-sm md:text-base">小歌单</span>
              <LinkArrow />
            </MagneticButton>
          )}
        </div>
      </motion.section>
      )}

      <SimpleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="w-[calc(100vw-2rem)] sm:w-[480px] md:w-[580px] lg:w-[640px]">
        <h2 className="text-lg font-semibold mb-4">我的文章</h2>
        <BlogModalContentClient />
      </SimpleModal>
      {CONFIG.showMusicPlayer && (
        <SimpleModal isOpen={isMusicPlayerOpen} onClose={() => setIsMusicPlayerOpen(false)} className="w-[calc(100vw-2rem)] sm:w-[420px] md:w-[480px] lg:w-[520px]">
          <MusicPlayer />
        </SimpleModal>
      )}

      {/* 项目 */}
      <motion.section variants={VARIANTS_SECTION} transition={TRANSITION_SECTION}>
        <h3 className="mb-4 md:mb-5 text-base md:text-lg font-medium">✨ 小玩意..?</h3>
        <div className="flex flex-wrap gap-2 md:gap-3 max-w-4xl">
          {filteredProjects.map((project) => (
            <MagneticButton key={project.name} href={project.link} className={btnClass}>
              <span className="font-medium text-sm md:text-base">{project.name}</span>
              <LinkArrow />
            </MagneticButton>
          ))}
        </div>
      </motion.section>

      {/* 联系方式 */}
      <motion.section variants={VARIANTS_SECTION} transition={TRANSITION_SECTION}>
        <h3 className="mb-4 md:mb-5 text-base md:text-lg font-medium">💌 与我联系</h3>
        <p className="mb-4 md:mb-5 text-sm md:text-base text-zinc-600 dark:text-zinc-400 break-all">
          邮箱：
          <a className="underline dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <div className="flex flex-wrap items-center justify-start gap-2 md:gap-3">
          {SOCIAL_LINKS.map((link) => (
            <MagneticButton key={link.label} href={link.link} className={btnClass}>
              <span className="text-xs md:text-sm">{link.label}</span>
              <LinkArrow />
            </MagneticButton>
          ))}
        </div>
      </motion.section>
    </motion.main>
  );
}

function LinkArrow() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-3 w-3">
      <path d="M3.64645 11.3536C3.45118 11.1583 3.45118 10.8417 3.64645 10.6465L10.2929 4L6 4C5.72386 4 5.5 3.77614 5.5 3.5C5.5 3.22386 5.72386 3 6 3L11.5 3C11.6326 3 11.7598 3.05268 11.8536 3.14645C11.9473 3.24022 12 3.36739 12 3.5L12 9.00001C12 9.27615 11.7761 9.50001 11.5 9.50001C11.2239 9.50001 11 9.27615 11 9.00001V4.70711L4.35355 11.3536C4.15829 11.5488 3.84171 11.5488 3.64645 11.3536Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
  );
}
