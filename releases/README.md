# Pacote Android

O aplicativo é o mesmo site, empacotado: todo o conteúdo vai dentro do APK e funciona sem internet. O progresso fica no aparelho; para levá-lo a outro, use *Exportar progresso* no Relicário.

## Versão atual

A **2.8.0** (versionCode 10) inclui a [navegação por páginas e a lista de UX e QA](../docs/UX-QA.md). O projeto Android padrão conserva o identificador original. O fluxo APK no GitHub Actions disponibiliza o artefato quando a execução termina com sucesso.

[Baixar AI Security Lab UX 2.8.0 para Android](https://github.com/LucasAALira/ai-security-lab/raw/refs/heads/Dev/releases/ai-security-lab-2.8.0-ux.apk)

Este APK de teste instala o **AI Security Lab UX** ao lado do aplicativo original. Mantenha a instalação anterior até conferir a importação do progresso. A assinatura e o conteúdo do pacote foram verificados. O teste em aparelho físico está pendente.

Para gerar outra cópia da prévia, use `UX_PREVIEW=1 sh scripts/build-apk.sh ai-security-lab-2.8.0-ux.apk` após compilar o site. A prévia tem armazenamento próprio. Exporte no Relicário da instalação anterior e importe a cópia na prévia se quiser continuar de onde parou.

### Pacotes disponíveis

| Arquivo | Versão | versionCode | Tamanho | SHA-256 |
| --- | --- | --- | --- | --- |
| [ai-security-lab-2.8.0-ux.apk](./ai-security-lab-2.8.0-ux.apk) | 2.8.0 UX | 10 | 3,82 MiB | `11e4b42a8c82bd0dbaa4f5ab9a8727209f61f8aff0bcd7ecca575a9245846236` |
| [`ai-security-lab-2.6.0.apk`](./ai-security-lab-2.6.0.apk) | 2.6.0 | 8 | 2.6M | `3df4fbdec4e1f447b337af9ac350549afd6d1a3533827cf63937e9aa9ca4a2d2` |

### Antes de atualizar o pacote padrão

O Android exige a mesma assinatura para atualizar o app existente. Exporte o progresso antes de trocar de instalação. Se as assinaturas forem diferentes, prefira testar com a prévia separada e mantenha o aplicativo antigo até validar o backup.

Para que as próximas versões instalem por cima, guarde uma chave fixa nos segredos do repositório
(*Settings › Secrets and variables › Actions*): `ANDROID_KEYSTORE_BASE64` (o arquivo em base64, de
`base64 -w0 minha.keystore`) e `ANDROID_KEYSTORE_PASSWORD`. O fluxo passa a usá-la e avisa no resumo
qual das duas situações ocorreu. Uma chave serve para sempre: guarde o arquivo fora do repositório.

## Como instalar

1. Baixe o arquivo no próprio aparelho (ou envie por cabo).
2. Abra o arquivo. Na primeira vez, o Android pede para permitir a instalação de fontes desconhecidas para o aplicativo que está abrindo o APK (navegador ou gerenciador de arquivos).
3. Android 7.0 ou mais novo (minSdk 24). Nenhuma permissão é usada além do acesso à internet, que só serve para abrir os links externos de referência.

**Este é um pacote de depuração, assinado com uma chave de teste.** Ele não vem de loja, não recebe atualização automática e não deve ser distribuído como versão oficial. Para atualizar, baixe o APK novo e instale por cima: o progresso é preservado enquanto a assinatura for a mesma.

## O que muda em cada versão

| Versão | O que entrou |
| --- | --- |
| 2.8.0 | Cinco páginas principais, abas fixas no celular, rotas próprias para as antigas seções e filtros preservados na URL. |
| 2.7.0 | Visual Cursemark em pixel art no site inteiro, com os chefes em sprite; menu de cinco entradas com submenus; chefe e módulo em páginas próprias; abertura com tutorial do módulo 01 e escolha entre três trilhas. |
| 2.6.0 | Nove amostras de análise de segredos baseadas em casos documentados (23 no total). |
| 2.5.0 | Treino de análise de código (Escrutínio): 14 amostras de triagem com falsos positivos e o quiz de o que fazer em seguida. |
| 2.4.0 | Quinze casos reais brasileiros nos dossiês. |
| 2.3.x | Ilustrações nas áreas, analogias nos módulos e exercícios de arquitetura. |

## Como gerar outra vez

```sh
npm run build && sh scripts/build-apk.sh
```

O script monta o APK sem Gradle, com as ferramentas do SDK apontadas por variáveis de ambiente (`ANDROID_JAR`, `AAPT2`, `ZIPALIGN`, `D8_JAR`, `APKSIGNER_JAR` e `KEYSTORE`); o cabeçalho do script explica cada uma. Com o Android Studio, o projeto em `android/` também abre normalmente (`./gradlew assembleDebug`).
