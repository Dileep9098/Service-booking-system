import React from 'react'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="admin-footer">
      <span>© {new Date().getFullYear()} Damoh Home Services</span>
      <div>
        <a href="/help">{t("footer.help")}</a>
        <a href="/terms">{t("footer.terms")}</a>
        <a href="/privacy">{t("footer.privacy")}</a>
      </div>
    </footer>
  )
}
