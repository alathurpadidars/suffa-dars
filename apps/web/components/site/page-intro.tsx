import type { ReactNode } from 'react';
import { HeroSection } from '@/components/brand/hero';

/** The blue band at the top of a website page, with the page's title (the V12 hero, smaller). */
export function PageIntro(props: {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <HeroSection sparkle={false}>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pt-9 pb-16 sm:px-6 sm:pt-12 sm:pb-20">
        {props.children}
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {props.title}
        </h1>
        <span aria-hidden="true" className="title-rule-light" />
        {props.description ? (
          <p className="max-w-2xl text-[17px] leading-relaxed text-(color:--suffa-navigation-text)">
            {props.description}
          </p>
        ) : null}
      </div>
    </HeroSection>
  );
}
