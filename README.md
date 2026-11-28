# Pace Guia

App web de arquivo único para corredores. O aluno escolhe o teste de Cooper (12 min), o de 3 km ou o de 5 km, digita o resultado e vê VO₂máx estimado (em faixa), pace de prova para 5, 10, 21 e 42 km e zonas de treino. Sem login: o último resultado fica salvo no próprio aparelho.

## Rodar local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Testar

```bash
npm test
```

Usa o test runner nativo do Node 20+, sem dependências.

## Estrutura

- `js/constants.js`: todas as constantes científicas, com fonte e nível de evidência.
- `js/calc.js`, `js/format.js`, `js/storage.js`, `js/summary.js`: módulos puros, testados em `test/`.
- `js/app.js`, `index.html`, `css/style.css`: interface.
- `docs/referencias.md`: fontes verificadas e lacunas conhecidas.
- `guia-pace-design.md` e `docs/superpowers/plans/`: desenho e plano.

## Publicar no GitHub Pages

Em Settings → Pages, escolha a branch `main` e a pasta raiz. O app é estático e não precisa de build.
