import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

describe('Dockerfile configuration', () => {
  const dockerfileContent = readFileSync(resolve(rootDir, 'Dockerfile'), 'utf-8')

  it('does not run npm ci with --omit-dev or --omit=dev before npm run build', () => {
    const lines = dockerfileContent.split('\n')
    const npmCiIndex = lines.findIndex((line) => line.includes('npm ci'))
    const npmBuildIndex = lines.findIndex((line) => line.includes('npm run build'))

    expect(npmCiIndex).toBeGreaterThanOrEqual(0)
    expect(npmBuildIndex).toBeGreaterThan(npmCiIndex)

    const npmCiLine = lines[npmCiIndex]
    expect(npmCiLine).not.toContain('--omit-dev')
    expect(npmCiLine).not.toContain('--omit=dev')
  })

  it('sets a non-root USER node in runtime stage before ENTRYPOINT', () => {
    const lines = dockerfileContent.split('\n')
    const userNodeIndex = lines.findIndex((line) => line.trim() === 'USER node')
    const entrypointIndex = lines.findIndex((line) => line.includes('ENTRYPOINT'))

    expect(userNodeIndex).toBeGreaterThanOrEqual(0)
    expect(entrypointIndex).toBeGreaterThan(userNodeIndex)
  })
})

describe('.dockerignore configuration', () => {
  const dockerignoreContent = readFileSync(resolve(rootDir, '.dockerignore'), 'utf-8')
  const ignorePatterns = dockerignoreContent
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))

  it('excludes .git, .env, and .env.*', () => {
    expect(ignorePatterns).toContain('.git')
    expect(ignorePatterns).toContain('.env')
    expect(ignorePatterns).toContain('.env.*')
  })
})
