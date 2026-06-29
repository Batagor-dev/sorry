"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

interface Props {
  onClose: () => void;
}

export default function LanguageAlertModal({ onClose }: Props) {
  const { setLanguage } = useLanguage();
  const [animateIn, setAnimateIn] = useState(false);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimateIn(true), 60);
    return () => clearTimeout(t);
  }, []);

  const choose = (lang: "id" | "en") => {
    setLanguage(lang);
    setAnimateOut(true);
    setTimeout(() => onClose(), 480);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        background: "rgba(0,0,0,0.35)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        opacity: animateOut ? 0 : animateIn ? 1 : 0,
        transition: "opacity 0.45s ease",
      }}
    >
      <style>{`
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(24px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .lang-btn-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 28px;
          border-radius: 100px;
          border: 1px solid rgba(0,0,0,0.1);
          background: transparent;
          font-family: var(--font-dm-sans), sans-serif;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          letter-spacing: 0.3px;
          transition: all 0.2s ease;
          color: #1c1917;
        }
        .lang-btn-item:hover {
          background: rgba(225,29,72,0.06);
          border-color: #e11d48;
          color: #e11d48;
          transform: translateY(-1px);
        }
        .lang-btn-item.primary {
          background: #e11d48;
          border-color: #e11d48;
          color: white;
        }
        .lang-btn-item.primary:hover {
          background: #be123c;
          border-color: #be123c;
          color: white;
          transform: translateY(-1px);
        }
        @media (prefers-color-scheme: dark) {
          .lang-btn-item {
            color: #fafaf9;
            border-color: rgba(255,255,255,0.1);
          }
          .lang-btn-item:hover {
            background: rgba(251,113,133,0.1);
            border-color: #fb7185;
            color: #fb7185;
          }
        }
      `}</style>

      <div
        style={{
          background: "var(--modal-bg, white)",
          border: "1px solid rgba(0,0,0,0.07)",
          borderRadius: "22px",
          padding: "52px 40px 44px",
          maxWidth: "380px",
          width: "100%",
          textAlign: "center",
          boxShadow: "0 32px 80px rgba(0,0,0,0.1), 0 4px 20px rgba(0,0,0,0.06)",
          animation: animateIn && !animateOut ? "cardIn 0.5s cubic-bezier(0.34,1.2,0.64,1) both" : undefined,
          opacity: animateOut ? 0 : 1,
          transform: animateOut ? "scale(0.95) translateY(12px)" : undefined,
          transition: animateOut ? "opacity 0.45s ease, transform 0.45s ease" : undefined,
        }}
        className="bg-white dark:bg-[#1c1917] dark:border-white/[0.06]"
      >
        {/* Heart icon */}
        <div style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          border: "1px solid rgba(225,29,72,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 28px",
          background: "rgba(225,29,72,0.05)",
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#e11d48">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>

        <h2 style={{
          fontFamily: "var(--font-cormorant), Georgia, serif",
          fontSize: "26px",
          fontWeight: 400,
          letterSpacing: "0.2px",
          marginBottom: "8px",
          color: "inherit",
        }}>
          Choose your language
        </h2>
        <p style={{
          fontFamily: "var(--font-dm-sans), sans-serif",
          fontSize: "13px",
          color: "#78716c",
          letterSpacing: "0.3px",
          marginBottom: "40px",
        }}>
          Pilih bahasa yang ingin kamu gunakan
        </p>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="lang-btn-item primary" onClick={() => choose("id")}>
            {/* Indonesia flag SVG */}
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <rect width="20" height="7" fill="#CE1126"/>
              <rect y="7" width="20" height="7" fill="white"/>
            </svg>
            Indonesia
          </button>
          <button className="lang-btn-item" onClick={() => choose("en")}>
            {/* UK flag simplified */}
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <rect width="20" height="14" fill="#012169"/>
              <path d="M0 0L20 14M20 0L0 14" stroke="white" strokeWidth="2.5"/>
              <path d="M10 0V14M0 7H20" stroke="white" strokeWidth="4"/>
              <path d="M10 0V14M0 7H20" stroke="#C8102E" strokeWidth="2.5"/>
              <path d="M0 0L20 14M20 0L0 14" stroke="#C8102E" strokeWidth="1.5"/>
            </svg>
            English
          </button>
        </div>
      </div>
    </div>
  );
}