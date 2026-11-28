# Pace Guia — desenho do app

## Intenção
App para o Diego e seus alunos. O aluno faz o teste sozinho, digita o resultado e vê na hora as estimativas. É um atalho para a lógica da planilha de zonas, sem abrir planilha.

## Objetivos
- Tela inicial com 3 cards: Cooper 12 min, teste de 3 km, teste de 5 km. O aluno escolhe um e preenche.
- Resultado ao vivo, sem botão de calcular.
- Abas ao lado explicando cada teste (como fazer, o que o número significa).
- Simples e bonito, mobile-first.

## Fora do escopo
- Sem login, sem conta, sem painel do treinador.
- Sem prescrição de treino semanal.
- Sem zonas por frequência cardíaca.
- Sem classificação por idade/sexo (versão 1).

## O que seria falha, mesmo funcionando
- Pace único e bonito para meia e maratona, passando falsa precisão.
- VO₂máx de campo apresentado como valor medido.
- Convenção de prática apresentada como medida validada.

## Abordagem (escolha minha)
Um arquivo web único, aberto por link no celular, com resultado salvo no aparelho. Descartei app nativo (custo desproporcional) e site com conta (dados pessoais e login sem necessidade). Pode virar app instalável depois.

## Telas
- **Início:** 3 cards. Ao tocar, abre o campo do teste e o resultado aparece embaixo.
- **Abas laterais** (barra inferior no celular): Cooper 12′, Teste 3 km, Teste 5 km, Referências.
- Aviso curto de segurança no rodapé.

## Cálculos (cada um com selo de evidência, como nos PDFs)
| Teste | Entrada | Saída | Base |
|---|---|---|---|
| Cooper 12′ | distância em metros | VO₂máx em faixa + pace médio | Cooper (1968); equação distância→VO₂máx. Estimativa, não medida |
| 3 km sozinho | mm:ss | pace; 5 e 10 km; 21 e 42 km em faixa; zonas | Projeção por expoente (convenção); zonas por % do pace (convenção) |
| 5 km sozinho | mm:ss | idem | idem |
| 3 km + 5 km | os dois tempos | **Velocidade crítica** (e D′ só como informação secundária) + zonas ancoradas na VC | Modelo linear distância×tempo (Monod & Scherrer; Hill), duas tentativas |

Regras:
- D′ de duas tentativas tem intervalo de confiança largo: aparece pequeno, com aviso, e nunca é usado para estratégia de prova.
- 5 e 10 km saem como número. 21 e 42 km saem sempre como faixa, com aviso de que projeção a partir de testes curtos tende a ser otimista.
- Zonas Z1–Z5 são convenção de prática (nível C), não limiares medidos. Isso fica escrito no app.
- Um aviso suave, sem bloqueio, se o pace do 5 km vier mais rápido que o do 3 km.

## Escolhas minhas para você conferir
1. Salvar o último resultado no aparelho (sem conta).
2. Botão opcional de enviar o resumo por WhatsApp.
3. Cooper mostra VO₂máx como faixa.
4. Zonas Z1–Z5 por % da velocidade crítica quando há os dois testes.
5. Visual: fundo claro ou escuro único, uma cor de destaque, campos grandes para mm:ss.

## Deixado para quem constrói
- Conferir cada equação e faixa de erro nas fontes originais antes de publicar.
- Definir o expoente e a faixa para 21 e 42 km, citando a fonte.
- Cuidado com quem leva mais de ~30 min no 5 km (a validade do modelo cai): confirmar na literatura e colocar aviso.
- Layout fino e microinterações.
