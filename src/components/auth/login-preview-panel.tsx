"use client";

import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "../../i18n/dictionaries";

type LoginPreviewPanelProps = {
  labels: Dictionary["login"];
  locale: Locale;
};

export function LoginPreviewPanel({
  labels,
  locale,
}: LoginPreviewPanelProps) {
  const fullText = labels.previewTitle;
  const [visibleText, setVisibleText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      const frame = window.requestAnimationFrame(() => {
        setVisibleText(fullText);
        setIsComplete(true);
      });

      return () => window.cancelAnimationFrame(frame);
    }

    const characters = Array.from(fullText);
    let characterIndex = 0;
    const frame = window.requestAnimationFrame(() => {
      setVisibleText("");
      setIsComplete(false);
    });

    const timer = window.setInterval(() => {
      characterIndex += 1;
      setVisibleText(characters.slice(0, characterIndex).join(""));

      if (characterIndex >= characters.length) {
        window.clearInterval(timer);
        setIsComplete(true);
      }
    }, locale === "th" ? 76 : 62);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, [fullText, locale]);

  return (
    <section className="login-typing-panel relative hidden min-h-svh overflow-hidden px-10 py-12 text-white lg:grid lg:place-items-center">
      <div className="login-typing-light login-typing-light-blue" />
      <div className="login-typing-light login-typing-light-gold" />

      <div className="relative z-10 w-full max-w-2xl">
        <p className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#A8D3E8]">
          InventoryBox
        </p>
        <h1
          className="min-h-[8.5rem] whitespace-pre-line text-5xl font-black leading-[1.12] tracking-normal text-white xl:min-h-[10rem] xl:text-6xl"
          aria-label={fullText.replace("\n", " ")}
        >
          <span aria-hidden="true">{visibleText}</span>
          <span
            className={`login-typing-cursor ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] rounded-full bg-[#F3BC3C] ${
              isComplete ? "login-typing-cursor-complete" : ""
            }`}
            aria-hidden="true"
          />
        </h1>
      </div>
    </section>
  );
}
