import React, { createContext, useContext, useState } from "react";
import translations from "../services/translations";

interface I18nContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string) => any;
}

type Props = {
  children: React.ReactNode; // Updated to use ReactNode for broader compatibility
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<Props> = ({ children }) => {
  const [language, setLanguage] = useState<string>(
    localStorage.getItem("language") || "vi"
  );

  const t = (key: string) => translations[language]?.[key] || key;

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
};
