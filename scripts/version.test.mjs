import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('mantém o texto e o selo de versão do README iguais ao package.json', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  const readme = readFileSync('README.md', 'utf8')
  expect(readme).toContain(`![versão ${version}](https://img.shields.io/badge/vers%C3%A3o-${version}-`)
})
