import i18n from './i18n'

function locale() {
  return i18n.language === 'en' ? 'en-GB' : i18n.language
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(new Date(value))
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
