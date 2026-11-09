# Verificação de composição (SCA)

> Última verificação: **2026-11-09** · npm 10.9.4 · Node 22.22.0 · branch `Dev`
> Repetir com `npm run sca` (ou os comandos da seção "Como refazer").

SCA (*Software Composition Analysis*) é olhar o que o projeto **não escreveu**: as
dependências de terceiros, de onde vieram, se têm vulnerabilidade conhecida e sob que licença
chegam. Num site estático como este, quase todo o código que roda no navegador do visitante é
de terceiros — React, Radix, Motion —, então é esse o conteúdo que carrega o risco.

## Resumo

| O que se olhou | Resultado |
| --- | --- |
| Vulnerabilidades conhecidas (todas) | **0** — nenhuma crítica, alta, média, baixa ou informativa |
| Vulnerabilidades só em produção | **0** |
| Pacotes depreciados | **0** |
| Scripts de instalação (`preinstall`/`install`/`postinstall`) | **0** em 263 pacotes |
| Origem dos pacotes | 263 de 263 em `registry.npmjs.org`, todos com hash de integridade |
| Lockfile em sincronia com o `package.json` | Sim |
| Licenças sem declaração | 0 |
| Licença copyleft forte (GPL/AGPL) | Nenhuma |

**Duas coisas foram corrigidas nesta verificação** (detalhe abaixo): a atribuição das fontes,
que a licença delas exige, e a falta de um comando fixo para repetir a checagem.

## Inventário

263 pacotes no total: **99 de produção** (vão para o navegador) e **164 de desenvolvimento**
(ficam na máquina de quem constrói o site). As 17 dependências diretas de produção puxam React
19, Radix UI, Motion, React Router, Lucide, Sonner, Rive e as cinco famílias de fonte.

### Licenças

| Licença | Pacotes | Observação |
| --- | --- | --- |
| MIT | 191 | Permissiva |
| Apache-2.0 | 6 | Permissiva, com cláusula de patente |
| MPL-2.0 | 6 | Copyleft **de arquivo**, e só no `lightningcss` — ferramenta de build do Tailwind, que não vai para o navegador |
| ISC | 4 | Permissiva |
| OFL-1.1 | 5 | As fontes; exige atribuição (ver abaixo) |
| MIT-0, BSD-2, BSD-3, BlueOak, CC0, 0BSD | 9 | Permissivas |

Nada de GPL, AGPL ou licença proprietária. O MPL-2.0 é o único copyleft e fica do lado de fora
do que o visitante recebe.

## Achados

### 1. Fontes sem atribuição · **corrigido**

As cinco famílias (Cinzel, Inter, JetBrains Mono, Pixelify Sans e Press Start 2P) estão sob
**SIL Open Font License 1.1**, que pede que o aviso de direito autoral e o texto da licença
sejam distribuídos junto com a fonte. Os arquivos `.woff2` iam para `dist/assets` sem nada
disso, e a Press Start 2P ainda declara nome reservado.

Agora as cinco licenças estão em `public/assets/fontes/` — publicadas com o site — e
creditadas em `public/assets/CREDITS.md`. A OFL não alcança o código que usa a fonte; os
cuidados que restam são não vender a fonte sozinha e não reaproveitar um nome reservado em uma
versão modificada.

### 2. Nenhuma checagem automática · **parcialmente corrigido**

O repositório não tem CI (`.github/workflows` não existe) nem `dependabot.yml`, então nada
avisa quando uma dependência ganha uma CVE. A verificação é limpa hoje; sem rotina, continua
limpa só por sorte.

Entrou o comando `npm run sca`, que falha em alta no conjunto todo e em média nas de
produção. Falta ligá-lo a algo que rode sozinho — ver "O que ainda falta".

### 3. Doze dependências diretas atrasadas · **sem risco conhecido**

Nenhuma tem vulnerabilidade, então é manutenção, não correção. Dentro da faixa do
`package.json` (um `npm update` resolve): `@rive-app/react-canvas`, `@tailwindcss/vite`,
`@vitejs/plugin-react`, `lucide-react`, `motion`, `react-router`, `tailwindcss`, `vite` e
`vitest`. Precisam de decisão, porque mudam de maior: `@types/node` (22 → 26), `typescript`
(5 → 7), `react-router` (7 → 8) e `@rive-app/canvas`, que está preso em `2.44.0` de propósito
e já tem `2.50.0`.

### 4. `lightningcss` em duas versões · **cosmético**

`1.32.0` e `1.33.0` convivem na árvore de desenvolvimento, com os binários de cada
plataforma repetidos. Não afeta o site publicado; some sozinho quando o Tailwind e o Vite
subirem juntos.

## O que não foi encontrado

Vale registrar o que se procurou e não apareceu, porque é onde a cadeia de suprimentos
costuma quebrar — os quatro dossiês de cadeia de suprimentos do próprio site (XZ Utils, 3CX,
SolarWinds e ua-parser-js) são exatamente isso:

- **Script rodando na instalação.** Nenhum dos 263 pacotes tem `preinstall`, `install` ou
  `postinstall`. Foi por aí que o `ua-parser-js` comprometido roubou credenciais em 2021.
- **Pacote vindo de fora do registro.** Nada de `git+`, tarball por URL ou registro privado:
  tudo em `registry.npmjs.org`, com `integrity` em todas as entradas, então `npm ci` recusa
  um pacote adulterado.
- **Pacote depreciado ou sem dono.** Nenhum marcado como depreciado no lockfile.
- **Mapa de código no pacote publicado.** `dist` não leva nenhum `.map`, então o código-fonte
  não vai junto para o servidor.

## Como refazer

```bash
npm run sca                      # falha em alta (tudo) e em média (só produção)
npm audit --json                 # relatório completo, para ler com calma
npm outdated                     # o que está atrasado
npm ls --omit=dev --all          # o que realmente vai para o navegador
```

O inventário de licenças e a varredura de scripts de instalação foram feitos lendo os
`package.json` do `node_modules` e o `package-lock.json` — não há ferramenta extra instalada,
e nenhuma é necessária para um projeto deste tamanho.

## O que ainda falta

1. **Rodar isso sozinho.** Um fluxo do GitHub Actions por semana e a cada *pull request*,
   chamando `npm run sca`, mais o `dependabot.yml` para abrir PR de atualização. Fica de fora
   desta mudança porque liga execução automática no repositório, o que é decisão do dono.
2. **Subir as nove dependências que estão dentro da faixa**, com a suíte e o axe como rede.
3. **Decidir sobre as quatro mudanças de maior** (TypeScript 7, React Router 8, `@types/node`
   26 e Rive 2.50), uma de cada vez.
