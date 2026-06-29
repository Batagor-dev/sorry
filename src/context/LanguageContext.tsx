"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "id" | "en";

export interface Translations {
  opening: string;
  text1: string;
  text2: string;
  text3: string;
  text4: string;
  text5: string;
  text6: string;
  text7: string;
  text8: string;
  text9: string;
  text10: string;
  text11: string;
}

const translations: Record<Language, Translations> = {
  id: {
    opening: "Haloo Cacaww...",

    text1: "Jujur aku gatau harus mulai dari mana hehehe",

    text2: "Aku tau kok kemungkinan chat aku yang kemarin cuma kamu baca aja, gapapa kok beneran",

    text3: "Cuman dari situ aku jadi kepikiran... mungkin emang ada sesuatu yang bikin kamu marah atau kecewa sama aku",

    text4: "Kalau emang ada, aku bener-bener minta maaf ya. Aku gak pernah ada niat sedikit pun buat bikin kamu gak nyaman",

    text5: "Sebenernya aku juga bingung salah aku dimana, tapi kalau emang aku ada salah, aku minta maaf ya Cacaww",

    text6: "Aku bikin ini bukan buat maksa kamu bales chat atau maksa kamu maafin aku kok hehehehehe",

    text7: "Aku cuma pengen nyampein apa yang dari kemarin ada di pikiran aku aja",

    text8: "Makasih ya udah pernah hadir, udah mau chat sama aku, udah mau ketemu juga. Jujur aku seneng banget waktu itu",

    text9: "Dan iya... aku juga jujur sama perasaan aku. Tanpa sadar aku jadi suka sama kamu hehe",

    text10: "Aku gak berharap kamu harus ngerasain hal yang sama kok. Aku cuma pengen minta maaf dan bilang makasih karena pernah hadir di hidup aku walaupun sebentar",

    text11: "Pokoknya... maaf ya Cacaww kalau aku pernah bikin kamu kesel, kecewa, atau gak nyaman. Semoga kamu selalu sehat, bahagia, dan semua yang kamu pengen bisa tercapai. Jangan marah lagi ya hehehehe"
  },

  en: {
    opening: "Hii Cacaww...",

    text1: "Honestly... I didn't even know how to start this heheehehe",

    text2: "I know you probably just read my last message without replying, and that's okay",

    text3: "It just made me think that maybe I did something that upset or disappointed you",

    text4: "If I really did, I'm truly sorry. I never meant to make you feel uncomfortable",

    text5: "To be honest, I still don't know what I did wrong, but if I hurt you in any way, I'm really sorry, Cacaww",

    text6: "I didn't make this to force you to reply or forgive me heheehehe",

    text7: "I just wanted to tell you what I've been keeping in my heart",

    text8: "Thank you for getting to know me, texting me, and spending time with me. Those moments really meant a lot to me",

    text9: "And yeah... I want to be honest. Somewhere along the way, I started liking you heheehehe",

    text10: "I'm not expecting you to feel the same. I just wanted to apologize and thank you for being part of my life, even if it was only for a short time",

    text11: "So... I'm really sorry if I ever made you upset, disappointed, or uncomfortable. I hope you're always happy, healthy, and that everything goes well for you. And... don't be mad at me anymore, okay? heheehehe"
  }
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("id");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("language") as Language;
    if (savedLang === "id" || savedLang === "en") {
      setLanguageState(savedLang);
    } else {
      const browserLang = navigator.language.startsWith("id") ? "id" : "en";
      setLanguageState(browserLang);
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: keyof Translations) => {
    return translations[language][key] || translations["en"][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {/* Prevent hydration mismatches by ensuring client-only values match on initial render */}
      {mounted ? children : <div style={{ visibility: "hidden" }}>{children}</div>}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};