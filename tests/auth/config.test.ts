// @vitest-environment node
import { expect, it } from 'vitest'
import { approvedKey, origin } from '../../src/auth/config'
import { checkedURL } from '../../src/auth/client'

it.each([undefined, '', ' ', 'http://localhost', origin + '/', origin + '?x', origin + '.invalid',
  origin + '@example.invalid', origin.replace('https:', 'http:')])('rejects unsafe destination %s', async url => {
  expect(await approvedKey(url, 'sb_publishable_synthetic')).toBeNull()
})
it.each([undefined, '', ' ', 'sb_secret_fake', 'sb_publishable_fake', 'eyJfake.fake.fake'])(
  'rejects unknown keys %#', async key => expect(await approvedKey(origin, key)).toBeNull())
it('confines transport to the project origin', () => {
  expect(checkedURL(origin + '/auth/v1/user').origin).toBe(origin)
  expect(() => checkedURL(origin + '.invalid')).toThrow()
  expect(() => checkedURL('https://x@' + new URL(origin).host)).toThrow()
})
