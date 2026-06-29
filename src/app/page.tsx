"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLanguage, Translations } from "@/context/LanguageContext";
import LanguageAlertModal from "@/components/LanguageAlertModal";

const MESSAGE_KEYS: (keyof Translations)[] = [
  "opening","text1","text2","text3","text4","text5",
  "text6","text7","text8","text9","text10",
];
const FINAL_KEY: keyof Translations = "text11";

const TYPING_SPEED = 36;
const DISPLAY_EXTRA = 2400;
const FADE_DURATION = 650;

type Phase =
  | { type: "idle" }
  | { type: "messages"; msgIndex: number; charIndex: number; fadeOut: boolean }
  | { type: "final"; charIndex: number };

function SvgPetal({ colorIdx }: { colorIdx: number }) {
  const palettes: [string, string][] = [
    ["#f9a8d4","#db2777"],
    ["#fda4af","#e11d48"],
    ["#c4b5fd","#7c3aed"],
    ["#ddd6fe","#8b5cf6"],
    ["#fecdd3","#f43f5e"],
    ["#fbcfe8","#9d174d"],
  ];
  const [c1, c2] = palettes[colorIdx % palettes.length];
  const id = `pg-${colorIdx}`;
  return (
    <svg width="16" height="22" viewBox="0 0 16 22" fill="none">
      <ellipse cx="8" cy="11" rx="6" ry="10" fill={`url(#${id})`} opacity="0.82"/>
      <defs>
        <radialGradient id={id} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor={c1}/>
          <stop offset="100%" stopColor={c2}/>
        </radialGradient>
      </defs>
    </svg>
  );
}

type PetalData = { id: number; left: number; delay: number; duration: number; colorIdx: number; sway: number };

export default function Home() {
  const { t } = useLanguage();

  const [showModal, setShowModal]           = useState(true);
  const [languageChosen, setLanguageChosen] = useState(false);
  const [phase, setPhase]                   = useState<Phase>({ type: "idle" });
  const [displayText, setDisplayText]       = useState("");
  const [finalText, setFinalText]           = useState("");
  const [showFinal, setShowFinal]           = useState(false);
  const [showImage, setShowImage]           = useState(false);
  const [showFlowers, setShowFlowers]       = useState(false);
  const [showFinalDone, setShowFinalDone]   = useState(false);
  const [petals, setPetals]                 = useState<PetalData[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    audioRef.current = new Audio("/assets/sound/Backstreet Boys.mp3");
    audioRef.current.loop = true;
    audioRef.current.volume = 0.45;
    return () => { audioRef.current?.pause(); };
  }, []);

  const handleModalClose = useCallback(() => {
    setShowModal(false);
    setLanguageChosen(true);
  }, []);

  // Start sequence after language chosen
  useEffect(() => {
    if (!languageChosen) return;
    audioRef.current?.play().catch(() => {});
    timerRef.current = setTimeout(() => {
      setPhase({ type:"messages", msgIndex:0, charIndex:0, fadeOut:false });
    }, 400);
    return clearTimer;
  }, [languageChosen, clearTimer]);

  // Typing machine — text1..text10
  useEffect(() => {
    if (phase.type !== "messages") return;
    const { msgIndex, charIndex, fadeOut } = phase;

    // All messages done → show flowers + image, then start final text
    if (msgIndex >= MESSAGE_KEYS.length) {
      setShowFlowers(true);
      setPetals(
        Array.from({ length: 30 }, (_, i) => ({
          id: i,
          left: (i * 3.7 + (i % 4) * 2.1) % 100,
          delay: (i * 0.38) % 10,
          duration: 7 + (i % 7),
          colorIdx: i % 6,
          sway: 12 + (i % 3) * 8,
        }))
      );
      // Short pause, then reveal image
      timerRef.current = setTimeout(() => {
        setShowImage(true);
        // Then start typing text11
        timerRef.current = setTimeout(() => {
          setShowFinal(true);
          setPhase({ type:"final", charIndex:0 });
        }, 1000);
      }, 800);
      return;
    }

    const fullText = t(MESSAGE_KEYS[msgIndex]);

    if (fadeOut) {
      timerRef.current = setTimeout(() => {
        setDisplayText("");
        setPhase({ type:"messages", msgIndex: msgIndex+1, charIndex:0, fadeOut:false });
      }, FADE_DURATION + 200);
      return;
    }

    if (charIndex < fullText.length) {
      timerRef.current = setTimeout(() => {
        setDisplayText(fullText.slice(0, charIndex + 1));
        setPhase({ type:"messages", msgIndex, charIndex: charIndex+1, fadeOut:false });
      }, TYPING_SPEED);
    } else {
      timerRef.current = setTimeout(() => {
        setPhase({ type:"messages", msgIndex, charIndex, fadeOut:true });
      }, DISPLAY_EXTRA);
    }

    return clearTimer;
  }, [phase, t, clearTimer]);

  // Final text11 typing
  useEffect(() => {
    if (phase.type !== "final") return;
    const fullText = t(FINAL_KEY);
    const { charIndex } = phase;

    if (charIndex < fullText.length) {
      timerRef.current = setTimeout(() => {
        setFinalText(fullText.slice(0, charIndex + 1));
        setPhase({ type:"final", charIndex: charIndex+1 });
      }, TYPING_SPEED);
    } else {
      // Done typing text11 — show button
      setShowFinalDone(true);
    }

    return clearTimer;
  }, [phase, t, clearTimer]);

  const isFadeOut   = phase.type === "messages" && phase.fadeOut;
  const isTypingMsg = phase.type === "messages" && phase.msgIndex < MESSAGE_KEYS.length;
  const msgIndex    = phase.type === "messages" ? phase.msgIndex : 0;
  const isOpening   = phase.type === "messages" && phase.msgIndex === 0;

  return (
    <>
      <style>{`
        @keyframes petalFall {
          0%   { transform: translateY(-50px) rotate(0deg); opacity: 0; }
          6%   { opacity: 1; }
          94%  { opacity: 0.75; }
          100% { transform: translateY(105vh) rotate(var(--r, 200deg)); opacity: 0; }
        }
        @keyframes petalSway {
          0%,100% { margin-left: 0; }
          33%     { margin-left: var(--s, 14px); }
          66%     { margin-left: calc(var(--s, 14px) * -0.8); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes imageReveal {
          0%   { opacity: 0; transform: scale(0.9) translateY(14px); filter: blur(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        @keyframes ringBreath {
          0%,100% { box-shadow: 0 0 0 0 rgba(225,29,72,0.15), 0 12px 48px rgba(0,0,0,0.08); }
          50%     { box-shadow: 0 0 0 10px transparent, 0 12px 48px rgba(0,0,0,0.08); }
        }
        @keyframes cursorBlink {
          0%,100% { opacity: 1; }
          50%     { opacity: 0; }
        }
        @keyframes dotPop {
          0%  { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.3); }
          100%{ transform: scale(1); opacity: 1; }
        }

        .petal-wrap {
          position: fixed;
          top: -50px;
          pointer-events: none;
          z-index: 1;
          animation: petalFall linear infinite, petalSway ease-in-out infinite;
        }

        .cursor-line::after {
          content: '';
          display: inline-block;
          width: 2px;
          height: 0.85em;
          background: #e11d48;
          margin-left: 3px;
          vertical-align: middle;
          border-radius: 1px;
          animation: cursorBlink 0.7s step-end infinite;
        }

        .progress-dot {
          height: 3px;
          border-radius: 2px;
          transition: all 0.4s cubic-bezier(0.34,1.56,0.64,1);
          background: rgba(0,0,0,0.08);
        }
        @media (prefers-color-scheme: dark) {
          .progress-dot { background: rgba(255,255,255,0.1); }
          .divider-line  { background: rgba(255,255,255,0.07) !important; }
        }
        .progress-dot.active { background: #e11d48; animation: dotPop 0.35s ease both; }
        .progress-dot.done   { background: #fda4af; opacity: 0.45; }

        .wa-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 32px;
          border-radius: 100px;
          background: #16a34a;
          color: white;
          font-family: var(--font-dm-sans, sans-serif);
          font-size: 15px;
          font-weight: 500;
          text-decoration: none;
          letter-spacing: 0.3px;
          box-shadow: 0 4px 24px rgba(22,163,74,0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          animation: fadeInUp 0.7s ease both;
        }
        .wa-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(22,163,74,0.38);
        }
      `}</style>

      {/* Modal always first */}
      {showModal && <LanguageAlertModal onClose={handleModalClose} />}

      {/* Petals — looping behind everything */}
      {showFlowers && petals.map((p) => (
        <div
          key={p.id}
          className="petal-wrap"
          style={{
            left: `${p.left}%`,
            ["--r" as string]: `${180 + p.colorIdx * 30}deg`,
            ["--s" as string]: `${p.sway}px`,
            animationDuration: `${p.duration}s, ${p.duration * 0.6}s`,
            animationDelay: `${p.delay}s, ${p.delay * 0.35}s`,
          }}
        >
          <SvgPetal colorIdx={p.colorIdx} />
        </div>
      ))}

      <main style={{
        position: "relative",
        zIndex: 2,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(48px, 10vw, 96px) clamp(24px, 6vw, 60px)",
      }}>

        {/* ── MESSAGES text1..text10 ── */}
        {isTypingMsg && (
          <div style={{
            maxWidth: "680px",
            width: "100%",
            textAlign: "center",
            transition: `opacity ${FADE_DURATION}ms ease, transform ${FADE_DURATION}ms ease`,
            opacity: isFadeOut ? 0 : 1,
            transform: isFadeOut ? "translateY(-10px)" : "translateY(0)",
          }}>
            {/* Text */}
            <p
              className={displayText && !isFadeOut ? "cursor-line" : ""}
              style={{
                fontFamily: "var(--font-cormorant, Georgia, serif)",
                fontSize: isOpening
                  ? "clamp(30px, 6vw, 52px)"
                  : "clamp(20px, 3.8vw, 34px)",
                fontStyle: isOpening ? "italic" : "normal",
                fontWeight: 300,
                lineHeight: 1.65,
                letterSpacing: "0.2px",
                minHeight: "80px",
                color: "inherit",
              }}
            >
              {displayText}
            </p>

            {/* Progress dots */}
            <div style={{
              display: "flex",
              gap: "5px",
              justifyContent: "center",
              alignItems: "center",
              marginTop: "52px",
            }}>
              {MESSAGE_KEYS.map((_, i) => (
                <div
                  key={i}
                  className={`progress-dot${i === msgIndex ? " active" : i < msgIndex ? " done" : ""}`}
                  style={{ width: i === msgIndex ? "26px" : "4px" }}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── FINAL SCENE — image + text11 + button, stays forever ── */}
        {showImage && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            maxWidth: "580px",
            width: "100%",
            textAlign: "center",
            animation: "fadeInUp 0.8s ease both",
          }}>
            {/* Photo */}
            <div style={{ animation: "imageReveal 0.9s cubic-bezier(0.34,1.2,0.64,1) both" }}>
              <div style={{
                width: "clamp(172px, 46vw, 240px)",
                height: "clamp(172px, 46vw, 240px)",
                borderRadius: "0%",
                padding: "3px",
                background: "linear-gradient(135deg, #fda4af, #c4b5fd, #fbbf24, #fda4af)",
                animation: "ringBreath 2.8s ease-in-out infinite",
              }}>
                <img
                  src="/assets/images/me/me.jpg"
                  alt="Me"
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
            </div>

            {/* Heart divider */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              justifyContent: "center",
              marginTop: "24px",
            }}>
              <div className="divider-line" style={{ width:"48px", height:"1px", background:"rgba(0,0,0,0.08)" }} />
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#e11d48" opacity="0.5">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              <div className="divider-line" style={{ width:"48px", height:"1px", background:"rgba(0,0,0,0.08)" }} />
            </div>

            {/* text11 typing */}
            {showFinal && (
              <div style={{ marginTop:"28px", padding:"0 12px", animation:"fadeIn 0.5s ease both" }}>
                <p
                  className={!showFinalDone ? "cursor-line" : ""}
                  style={{
                    fontFamily: "var(--font-cormorant, serif)",
                    fontSize: "clamp(17px, 3.5vw, 26px)",
                    fontStyle: "italic",
                    fontWeight: 300,
                    lineHeight: 1.8,
                    letterSpacing: "0.2px",
                    minHeight: "56px",
                    color: "inherit",
                  }}
                >
                  {finalText}
                </p>

                {/* WA button — only after text11 fully typed */}
                {showFinalDone && (
                  <div style={{ marginTop: "44px", animation:"fadeInUp 0.6s ease both" }}>
                    <div style={{
                      display:"flex", alignItems:"center", gap:"14px", marginBottom:"28px",
                    }}>
                      <div className="divider-line" style={{ flex:1, height:"1px", background:"rgba(0,0,0,0.07)" }} />
                      <span style={{
                        fontFamily:"var(--font-dm-sans, sans-serif)",
                        fontSize:"11px",
                        letterSpacing:"2.5px",
                        textTransform:"uppercase",
                        opacity: 0.35,
                        color:"inherit",
                      }}>reply</span>
                      <div className="divider-line" style={{ flex:1, height:"1px", background:"rgba(0,0,0,0.07)" }} />
                    </div>

                    <a
                      href="https://wa.me/6281313254902"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wa-btn"
                    >
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      Chat on WhatsApp
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}