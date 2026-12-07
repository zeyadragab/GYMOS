import { ErrorState } from '@/ui/ErrorState'

/** Any unknown link (old deep link, typo) lands here instead of a blank screen. */
export default function NotFound() {
  return <ErrorState kind="notFound" />
}
