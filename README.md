# Aulão do Bagre

Quadro tático de futebol pra montar jogadas e ensinar quem está começando no Clubs do EA FC 27.

- Arraste jogadores dos dois times, com 29 formações prontas
- Desenhe passes, corridas e áreas
- Monte lances em passos e dê play
- Assista a 9 aulas animadas
- Escale o elenco do clube

## Rodar

É uma página estática, sem instalação nem build: abra o `index.html` no navegador.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Estrutura da página |
| `estilo.css` | Visual |
| `app.js` | Campo, desenho, animação e painéis |
| `dados.js` | Elenco, formações, aulas e gírias |

A página abre sempre com o campo vazio. Quadros, escalação salva e elenco ficam só no navegador de quem salvou. Pra passar um quadro adiante, use "Copiar código".

## Atalhos

`1` a `6` trocam a ferramenta, `Espaço` dá play, `F` recolhe o painel, `Ctrl+Z` desfaz.

## Publicar

Ao mudar `app.js`, `dados.js` ou `estilo.css`, troque o `?v=` do arquivo no `index.html`. Sem isso o navegador pode usar a versão antiga por alguns minutos.
