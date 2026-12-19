import { useTranslation } from 'react-i18next'
import { ApiError, NETWORK_ERROR } from './client'

export function useErrorMessage() {
  const { t } = useTranslation()

  return (error: unknown): string => {
    switch (error instanceof ApiError ? error.status : null) {
      case NETWORK_ERROR:
        return t('errors.network')
      case 400:
        return t('errors.badRequest')
      case 401:
        return t('errors.unauthorized')
      case 403:
        return t('errors.forbidden')
      case 404:
        return t('errors.notFound')
      case 409:
        return t('errors.conflict')
      default:
        return t('errors.unexpected')
    }
  }
}