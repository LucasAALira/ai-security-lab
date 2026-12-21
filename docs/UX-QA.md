# Navegação do AI Security Lab 2.8.0

A Jornada concentra a missão atual e a retomada do estudo. A barra principal abre cinco páginas. Cada opção dentro delas tem endereço próprio e pode ser aberta diretamente ou salva como favorito.

| Página | Destinos principais |
| --- | --- |
| Jornada · `#/` | Missão atual, trilha, missões do dia e busca |
| Estudar · `#/estudar` | Trilha, áreas, módulos por tema, revisão, pré-requisitos e busca |
| Praticar · `#/praticar` | Desafios, campanhas, casos reais, análise de código, arquitetura, laboratório, cenários e leitura técnica |
| Progresso · `#/progresso` | Contratos, tarefas e XP, Relicário e backup, troféus, loja, tempo, crônicas e configurações do Android |
| Biblioteca · `#/biblioteca` | Matérias completas, cobertura, referências e conteúdos previstos |

## Lista de UX e critérios de aceite

| Prioridade | Problema | Critério de aceite |
| --- | --- | --- |
| Alta | O menu deslocava uma página longa | Cada opção abre somente o destino escolhido e atualiza a URL. Ao voltar, o usuário reencontra a tela anterior. |
| Alta | Algumas opções ficavam fora da faixa visível no celular | As cinco abas ficam visíveis sem rolagem horizontal. Cada aba tem ícone, texto, indicação de seleção e pelo menos 44 px de altura. |
| Alta | Uma tarefa dependia de outra seção já montada | Resolver cenário abre o caso certo em `#/cenarios/:caso`. Ver módulos da trilha abre o tema escolhido em `#/modulos`. |
| Alta | A barra cobria conteúdo | O menu lateral reserva espaço no computador. No celular, o fim da página, avisos e controles respeitam o espaço das abas. |
| Média | O usuário perdia a localização | A área atual recebe destaque, o título identifica a tela e o foco vai ao conteúdo ao trocar de página. |
| Média | Campos longos e controles pequenos | O laboratório mostra o texto selecionado em várias linhas. As opções do menu têm rótulo e descrição legíveis. |
| Média | A lista de tarefas demorava a aparecer | XP e sugestões ficam em um painel recolhível. Pendências ficam à vista e podem ser filtradas. |
| Média | Favoritos antigos podiam parar de funcionar | Endereços antigos como `#/?secao=hoje` são substituídos pela rota atual, sem criar uma volta intermediária no histórico. |

## QA executado

- [x] Compilação TypeScript e Vite e suíte de 2.364 testes em 50 arquivos.
- [x] Chromium com 31 destinos de navegação em larguras de 320, 360, 768 e 1280 px. Verificados título, área ativa, altura das abas e largura do conteúdo e do menu. A opção exclusiva do APK usou a ponte Android simulada.
- [x] Abertura das quatro páginas de categoria e retorno de um cenário ao porte selecionado e ao menu Praticar pela função de retorno do aplicativo.
- [x] Busca e filtro de trilha após recarga, 15 redirecionamentos antigos, navegação por teclado e gravação de progresso após concluir o laboratório e recarregar.
- [x] Compilação do Android padrão e da prévia UX. Os 165 arquivos do site em cada APK coincidem byte a byte com a pasta dist. Assinatura e alinhamento da prévia verificados.

## QA pendente em aparelho Android

- [ ] Instalar a prévia AI Security Lab UX ao lado do aplicativo anterior e abrir sem internet. Conferir ícone, tela inicial e rotação.
- [ ] Com navegação por gestos e depois com três botões, abrir Praticar, Cenários por porte e um caso. Voltar deve retornar à lista e depois a Praticar. Em um diálogo, Voltar deve fechá-lo primeiro.
- [ ] Com TalkBack e fonte ampliada, conferir ordem de leitura, aba selecionada e acesso ao último botão com o teclado virtual aberto.
- [ ] No aplicativo antigo, exportar o progresso pelo Relicário. Importar a cópia na prévia e comparar XP, anotações, herói e conquistas. Preservar o app anterior e o backup até conferir os dados.

## Como repetir

Rode `npm ci`, `npm test` e `npm run build`. Sirva a pasta dist com `python iniciar.py --host 127.0.0.1` e percorra a tabela. Para o Android, siga as instruções de [compilação](../releases/README.md). A prévia usa o identificador separado `io.github.lucasaalira.aisecuritylab.ux280` e uma chave de teste. O progresso fica isolado entre instalações.
