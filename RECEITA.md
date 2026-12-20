# 🧬 Receita para recriar: SK Um por Um

_Gerada sem IA, lendo 40 arquivo(s). Serve para remontar este app como HTML modular — com qualquer IA, um arquivo por vez._

## 1. O que é

- **Nome:** SK Um por Um
- **Partes de código:** 18 (2 tela, 11 logica, 0 servidor, 0 dados, 5 estilo)
- **Tem servidor (rotas /api):** não — dá para ser só HTML
- **Peças de fora (bibliotecas):** react, react-dom

## 2. Estrutura modular proposta

```
index.html            ← a página; chama os módulos NA ORDEM
css/app.css           ← o visual
js/00-core.js         ← a "locomotiva": cria window.APP (registrar, guardar, avisar)
js/10-codigo.js       ← logica (era js/01-codigo.js)
js/15-codigo.js       ← logica (era js/02-codigo.js)
js/20-codigo.js       ← 10-projeto (era js/03-codigo.js)
js/25-codigo.js       ← logica (era js/04-codigo.js)
js/30-codigo.js       ← 30-fatiar (era js/05-codigo.js)
js/35-codigo.js       ← logica (era js/06-codigo.js)
js/40-codigo.js       ← 50-converter (era js/07-codigo.js)
js/45-codigo.js       ← previa-viva (era js/08-codigo.js)
js/50-codigo.js       ← 60-previa (era js/09-codigo.js)
js/55-codigo.js       ← 70-terminal (era js/10-codigo.js)
js/60-codigo.js       ← logica (era js/11-codigo.js)
js/65-hub.js          ← SK Um por -modular 20-12-2026, 02-50-30 — SK Um por -modular 20-12-202 (era hub.html)
js/70-inicio.js       ← SK Um por Um (era index.html)
js/99-app.js          ← o último: monta a tela com o que embarcou
```

## 3. As partes, uma por uma

| # | Era | Vira | Tipo | O que faz | Usa |
|---|---|---|---|---|---|
| 1 | `js/01-codigo.js` | `js/10-codigo.js` | logica | — | — |
| 2 | `js/02-codigo.js` | `js/15-codigo.js` | logica | abrirDB | — |
| 3 | `js/03-codigo.js` | `js/20-codigo.js` | logica | 10-projeto | — |
| 4 | `js/04-codigo.js` | `js/25-codigo.js` | logica | dir, juntarCaminho, achar, resolver | — |
| 5 | `js/05-codigo.js` | `js/30-codigo.js` | logica | 30-fatiar | — |
| 6 | `js/06-codigo.js` | `js/35-codigo.js` | logica | detectarProv, cfg, salvarCfg, chamar | 02-estilo.css |
| 7 | `js/07-codigo.js` | `js/40-codigo.js` | logica | 50-converter | — |
| 8 | `js/08-codigo.js` | `js/45-codigo.js` | logica | previa-viva | 03-estilo.css, 04-estilo.css, 05-estilo.css |
| 9 | `js/09-codigo.js` | `js/50-codigo.js` | logica | 60-previa | , main.jsx |
| 10 | `js/10-codigo.js` | `js/55-codigo.js` | logica | 70-terminal | — |
| 11 | `js/11-codigo.js` | `js/60-codigo.js` | logica | pinta | — |
| 12 | `hub.html` | `js/65-hub.js` | tela | SK Um por -modular 20-12-2026, 02-50-30 — SK Um por -modular 20-12-2026, 02-50-30 | hub.webmanifest, favicon.ico, icon.svg, apple-touch-icon.png |
| 13 | `css/01-estilo.css` | css/app.css | estilo | — | — |
| 14 | `index.html` | `js/70-inicio.js` | tela | SK Um por Um | 01-codigo.js, 01-estilo.css, manifest.json, favicon.ico |
| 15 | `css/02-estilo.css` | css/app.css | estilo | — | — |
| 16 | `css/03-estilo.css` | css/app.css | estilo | — | — |
| 17 | `css/04-estilo.css` | css/app.css | estilo | — | — |
| 18 | `css/05-estilo.css` | css/app.css | estilo | — | — |

## 4. Montar passo a passo (cada bloco é um pedido pronto: 📋 Copiar → colar na IA)

### Passo 0 — combinar as regras com a IA

```text
Vamos recriar o app "SK Um por Um" como HTML MODULAR, que abre pelo index.html, sem servidor e sem nada da Replit.
Regras: (1) index.html chama os arquivos js/ na ordem, antes do </body>; (2) js/00-core.js cria window.APP com APP.registrar(modulo), APP.guardar(chave, valor) em IndexedDB/localStorage e APP.avisar(texto); (3) cada arquivo js/NN-nome.js cuida de UM assunto, começa com (function (APP) { e termina com })(window.APP); (4) js/99-app.js vem por último e monta a tela com os módulos registrados; (5) textos em português do Brasil.
Vou pedir UM arquivo por vez. Responda só com o arquivo completo, sem cortar nada. Primeiro: crie index.html, css/app.css e js/00-core.js.
```

### Passo 1 — `js/10-codigo.js` (era `js/01-codigo.js`, 1 linhas)

```text
Crie js/10-codigo.js. Ele é uma parte de logica do app.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 2 — `js/15-codigo.js` (era `js/02-codigo.js`, 29 linhas)

```text
Crie js/15-codigo.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: abrirDB.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 3 — `js/20-codigo.js` (era `js/03-codigo.js`, 26 linhas)

```text
Crie js/20-codigo.js. Ele faz: 10-projeto.
No app original ele tinha estas funções/partes: lerZip, importar, ghTok, b64txt, importarRepo, pega, ligarGH, grupo, desenhar.
Ele chamava estes endereços: https://raw.githubusercontent.com/. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 4 — `js/25-codigo.js` (era `js/04-codigo.js`, 21 linhas)

```text
Crie js/25-codigo.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: dir, juntarCaminho, achar, resolver, aliasesDe, calcular, desenhar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 5 — `js/30-codigo.js` (era `js/05-codigo.js`, 6 linhas)

```text
Crie js/30-codigo.js. Ele faz: 30-fatiar.
No app original ele tinha estas funções/partes: fatiar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 6 — `js/35-codigo.js` (era `js/06-codigo.js`, 216 linhas)

```text
Crie js/35-codigo.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: detectarProv, cfg, salvarCfg, chamar, perguntar, listarModelos, carregarTudo, salvarConversas, salvarCerebro, novaConversa, convAberta, tituloAuto, cerebrosAtivos, contextoProj, iniciarVoz, falar, fmt, exportarBackup.
Ele chamava estes endereços: /proxy/ia. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 7 — `js/40-codigo.js` (era `js/07-codigo.js`, 28 linhas)

```text
Crie js/40-codigo.js. Ele faz: 50-converter.
No app original ele tinha estas funções/partes: TAM, nomeSaida, assinatura, pedido, codigoDe, linhas, guardar, preparar, desenhar, pacote.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 8 — `js/45-codigo.js` (era `js/08-codigo.js`, 26 linhas)

```text
Crie js/45-codigo.js. Ele faz: previa-viva.
No app original ele tinha estas funções/partes: ext, b64, carregarBabel, montar, dirDe, norm, achar, resolver, dataUri, cssCom, modulo, visita, aviso, bin.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 9 — `js/50-codigo.js` (era `js/09-codigo.js`, 17 linhas)

```text
Crie js/50-codigo.js. Ele faz: 60-previa.
No app original ele tinha estas funções/partes: conjunto, lista, achaIndex, espiar, rodar, pintarLista, desenhar, paginaMontada.
O original usava as bibliotecas react, react-dom: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 10 — `js/55-codigo.js` (era `js/10-codigo.js`, 34 linhas)

```text
Crie js/55-codigo.js. Ele faz: 70-terminal.
No app original ele tinha estas funções/partes: tok, ligado, escrever, status, conectar, mandar, cmd, levarProjeto, desenhar, rodar, verificar, gerarExe, __init__, log_message.
Ele chamava estes endereços: /pc/verificar, http://127.0.0.1:, /pc/preparar-exe. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 11 — `js/60-codigo.js` (era `js/11-codigo.js`, 16 linhas)

```text
Crie js/60-codigo.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: pinta.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 12 — `js/65-hub.js` (era `hub.html`, 81 linhas)

```text
Crie js/65-hub.js. Ele faz: SK Um por -modular 20-12-2026, 02-50-30 — SK Um por -modular 20-12-2026, 02-50-30.
No app original ele tinha estas funções/partes: rec, esc, card, show.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 13 — `js/70-inicio.js` (era `index.html`, 62 linhas)

```text
Crie js/70-inicio.js. Ele faz: SK Um por Um.
Ele usa o que já foi criado em: js/10-codigo.js, js/15-codigo.js, js/20-codigo.js, js/25-codigo.js, js/30-codigo.js, js/35-codigo.js, js/40-codigo.js, js/45-codigo.js, js/50-codigo.js, js/55-codigo.js, js/60-codigo.js (pelo APP).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 14 — `js/99-app.js` e conferir

```text
Crie js/99-app.js: ele olha APP.modulos e monta o menu/abas com um botão para cada módulo. Depois, me mande o index.html atualizado com todos os <script src="js/…"> na ordem certa: js/00-core.js, js/10-codigo.js, js/15-codigo.js, js/20-codigo.js, js/25-codigo.js, js/30-codigo.js, js/35-codigo.js, js/40-codigo.js, js/45-codigo.js, js/50-codigo.js, js/55-codigo.js, js/60-codigo.js, js/65-hub.js, js/70-inicio.js, js/99-app.js.
```

## 5. Conferir no final

- [ ] Abrir o index.html na prévia: aparece a tela sem erro (▤ console vazio)?
- [ ] Cada botão abre a sua parte?
- [ ] Fechar e abrir de novo: os dados continuam?
- [ ] Nada com "replit", "REPL_", "@workspace" no código (🏗️ Preparar confere).
- [ ] 📱 PWA → deixar instalável; 📦 APK ou 🖥️ .exe.
