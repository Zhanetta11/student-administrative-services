import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApiState } from '../api/useApi'
import { useErrorMessage } from '../api/useErrorMessage'
import { Alert } from './Alert'
import { Button } from './Button'

interface AsyncContentProps<T> {
  state: ApiState<T>
  children: (data: T) => ReactNode
}

export function AsyncContent<T>({ state, children }: AsyncContentProps<T>) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { data, error, reload } = state

  return (
    <>
      {error !== null && (
        <div className="mb-6">
          <Alert tone="error">
            <p className="mb-3">{errorMessage(error)}</p>
            <Button variant="secondary" onClick={() => void reload()}>
              {t('common.retry')}
            </Button>
          </Alert>
        </div>
      )}
      {data !== null && children(data)}
      {data === null && error === null && <Loading />}
    </>
  )
}

export function Loading() {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex items-center gap-3 py-12 text-neutral-600">
      <span className="size-5 animate-spin rounded-full border-2 border-navy-200 border-t-navy-700 motion-reduce:animate-none" />
      {t('common.loading')}
    </div>
  )
}