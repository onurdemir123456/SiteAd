import React, { createContext, useContext, useState, useEffect } from "react";
import tr from "../translations/tr";
import en from "../translations/en";
import supabase from "../helper/supabaseClient";

const LanguageContext = createContext();

const translations = { tr, en };

export const LanguageProvider = ({ children }) => {
  const stored = localStorage.getItem("language") || "tr";
  const [language, setLanguage] = useState(stored);

  useEffect(() => {
    const loadLanguage = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;

      const { data } = await supabase
        .from("settings")
        .select("language")
        .eq("id", authData.user.id)
        .single();

      if (data?.language) {
        setLanguage(data.language);
        localStorage.setItem("language", data.language);
      }
    };
    loadLanguage();
  }, []);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);