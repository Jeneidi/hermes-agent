import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import type { ArtifactRecord } from '../artifacts/artifact-utils'

import { ItemThumb } from './library-collections'

const png = (fill: string) => `data:image/png;base64,${fill}`

const image = (value: string): ArtifactRecord => ({
  href: value,
  id: 'image',
  kind: 'image',
  label: 'cat.png',
  sessionId: 'chat',
  sessionTitle: 'Moodboard',
  timestamp: 1000,
  value
})

afterEach(cleanup)

it('shows a restored image again after its thumbnail failed to decode', async () => {
  const { container, rerender } = render(<ItemThumb chat={undefined} item={image(png('AAAA'))} />)
  const thumb = () => container.querySelector<HTMLElement>('[data-slot="library-thumb"]')!
  const src = () => thumb().querySelector('img')?.getAttribute('src')

  await waitFor(() => expect(src()).toBe(png('AAAA')))
  fireEvent.error(thumb().querySelector('img')!)
  await waitFor(() => expect(thumb().querySelector('.library-thumb-missing')).not.toBeNull())

  // Restoring an older version changes the source: it renders, without the previous source's placeholder.
  rerender(<ItemThumb chat={undefined} item={image(png('BBBB'))} />)
  await waitFor(() => expect(src()).toBe(png('BBBB')))
  expect(thumb().querySelector('.library-thumb-missing')).toBeNull()
})
