import React from "react";
import { useTranslation } from "react-i18next";

export default function LanguageSelector({ compact = false }) {
  const { i18n, t } = useTranslation();

  const changeLanguage = (language) => {
    if (!["hi", "en"].includes(language)) {
      return;
    }

    i18n.changeLanguage(language).catch(() => {});
    localStorage.setItem("preferredLanguage", language);
    document.documentElement.lang = language;
  };

  return (
    <div
      className={compact ? "language-selector compact" : "language-selector"}
      role="group"
      aria-label={t("common.language")}
    >
      {!compact && <span className="language-selector-label">{t("common.language")}</span>}
      <div className="language-toggle">
        <button
          type="button"
          className={i18n.resolvedLanguage === "en" ? "active" : ""}
          aria-label="English"
          aria-pressed={i18n.resolvedLanguage === "en"}
          onClick={() => changeLanguage("en")}
        >
          EN
        </button>
        <button
          type="button"
          className={i18n.resolvedLanguage === "hi" ? "active" : ""}
          aria-label="हिन्दी"
          aria-pressed={i18n.resolvedLanguage === "hi"}
          onClick={() => changeLanguage("hi")}
        >
          हिं
        </button>
      </div>
    </div>
  );
}
