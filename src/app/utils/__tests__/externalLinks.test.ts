import { describe, it, expect, vi } from 'vitest'
import * as externalLinksModule from '../externalLinks'

vi.setConfig({ testTimeout: 30_000 })

describe('externalLinks', () => {
  it('file should contain groups of links as objects', () => {
    expect(Object.entries(externalLinksModule).length).toBeGreaterThan(0)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const [_linksGroupName, linksGroup] of Object.entries(externalLinksModule)) {
      expect(typeof linksGroup).toBe('object')
      expect(Object.entries(linksGroup).length).toBeGreaterThan(0)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      for (const [_linkName, url] of Object.entries(linksGroup)) {
        if (url === undefined) continue
        expect(typeof url).toBe('string')
        expect(url).toMatch(/^(https|mailto):/)
      }
    }
  })

  describe('should be reachable', () => {
    const { reddit, twitter } = externalLinksModule.socialMedia
    for (const [linksGroupName, linksGroup] of Object.entries(externalLinksModule)) {
      for (const [linkName, originalUrl] of Object.entries(linksGroup)) {
        let url = originalUrl
        if (!url || typeof url !== 'string') continue
        if (!!reddit && url.startsWith(reddit)) continue // Reddit often returns 504
        if (!!twitter && url.startsWith(twitter)) continue // redirect loop
        if (url.startsWith(externalLinksModule.referrals.coinGecko)) continue // CoinGecko has CloudFlare DDOS protection
        if (url.startsWith(externalLinksModule.faucets.oasisTestnet)) continue // CloudFlare blocks native fetch User-Agent
        if (url.startsWith(externalLinksModule.ipfs.proxyPrefix)) continue // ipfs.io often returns 429
        if (url.startsWith('mailto')) continue // We can't test email addresses

        if (url.startsWith(externalLinksModule.github.commit)) {
          url += '904840745dde1a5dfff6608213e50dfa4d4ee7c8'
        }
        if (url.startsWith(externalLinksModule.github.releaseTag)) {
          url += 'v1.2.0'
        }

        it.concurrent(
          `${linksGroupName} ${linkName} ${url}`,
          {
            retry: 3,
          },
          async () => {
            const response = await fetch(url, { method: 'GET' })
            expect(response.status).toBe(200)
          },
        )
      }
    }
  })
})
