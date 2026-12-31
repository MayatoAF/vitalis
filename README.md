# Vitalis

PWA de cuidado diário para acompanhar **calorias, hidratação, carboidratos e glicemia** — com animações em three.js, banco local (IndexedDB) e funcionamento **100% offline**. Nenhum dado sai do dispositivo: não existe conta, servidor ou rastreamento.

![Dashboard do Vitalis](docs/dashboard.webp)

| Glicemia | Hidratação | Progresso no celular |
| --- | --- | --- |
| ![Glicemia](docs/glicemia.webp) | ![Hidratação](docs/hidratacao.webp) | ![Progresso](docs/progresso-mobile.webp) |

> **Demo online:** https://mayatoaf.github.io/vitalis/ · **Código:** https://github.com/MayatoAF/vitalis

## O que o app faz

| Área | Recursos |
| --- | --- |
| **Hoje** | Resumo do dia com orbe 3D reativo, metas, atalhos de registro e linha do tempo |
| **Nutrição** | Diário por refeição, base com 695 alimentos (TACO/NEPA-UNICAMP + curados com porções caseiras) (busca sem acento, recentes e frequentes), repetir refeição de ontem, refeições salvas, porções, macros, fibras, açúcar/sódio, gráfico semanal, alimentos personalizados editáveis e exercício no balanço calórico |
| **Hidratação** | Copo 3D com nível animado, atalhos (200–750 ml), volume personalizado, média de 7 dias e histórico |
| **Carboidratos** | Total por refeição, estimativa de bolus por refeição e calculadora com relação carbo/insulina, fator de sensibilidade, insulina ativa estimada das doses registradas, tetos de sanidade e confirmação antes de registrar a dose |
| **Glicemia** | Curva 3D das leituras, leituras na meta, GMI (só com 14+ leituras em 14 dias), variabilidade (CV), médias por contexto e histórico editável |
| **Progresso** | Peso e IMC com escala visual, **faixa de peso ideal (IMC 18,5–24,9)** e distância até ela, tendência de 30 dias, resumo semanal, sequência e conquistas |
| **Ajustes** | Perfil, metas automáticas ou manuais, parâmetros clínicos confirmados, lembretes locais (água, glicemia pós-refeição, pesagem), modo sem 3D, tema claro/escuro, backup/importação validado, CSV e dados de demonstração |

### Metas calculadas

- **Gasto energético:** Mifflin-St Jeor + fator de atividade, com déficit/superávit conforme o objetivo.
- **Macros:** proteína por kg, gordura e carboidratos distribuídos sobre a meta calórica (todos ajustáveis).
- **Água:** 35 ml por kg, com limites de segurança.
- **Glicemia:** tempo na meta, GMI (3,31 + 0,02392 × média) e coeficiente de variação.
- **Bolus:** `(carboidratos ÷ ICR) + (glicemia atual − alvo) ÷ ISF − insulina ativa`, arredondado ao incremento configurado (0,5 U caneta, 0,05/0,1 U bomba). Insulina ativa é estimada das doses rápidas registradas com decaimento quadrático no tempo de ação configurado; glicemia pré-preenchida só vale com até 30 min; valores fora da faixa plausível são recusados.

> ⚕️ **Aviso:** o Vitalis é educativo e organiza registros. Não diagnostica, não prescreve e não substitui acompanhamento médico ou nutricional. Metas e doses devem ser definidas pela sua equipe de saúde.

## Stack

- **React 19 + TypeScript + Vite 7** — interface e build, com layout **mobile-first** (áreas de toque ≥ 38 px, sheets em tela cheia, safe areas de iPhone e tipografia adaptativa).
- **three.js** — quatro cenas: orbe do dashboard, copo d'água com clipping e ondas, fita 3D de glicemia com pulso luminoso percorrendo a curva e molécula de carboidratos. Renderer com pausa fora da tela, limite de DPR, descarte completo e respeito a `prefers-reduced-motion`.
- **IndexedDB** — stores `profile`, `logs` (índices por data e tipo), `foods` e `meta`; fallback em memória quando o navegador bloqueia o banco.
- **Service worker próprio** — precache versionado por hash de conteúdo, navegação network-first com fallback offline, cache-first para assets e fluxo de atualização com aviso.
- **Sem dependências de UI, gráficos ou estado** — CSS, SVG e hooks próprios.

## Rodando

Requisitos: Node 20.19+ (ou 22.12+) e pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5178
```

Build de produção e servidor local:

```bash
pnpm build
pnpm serve        # http://127.0.0.1:5178
```

O service worker só é registrado no build de produção. Para testar offline, use `pnpm build && pnpm serve`, abra o app, aguarde o precache e então desligue a rede (DevTools → Network → Offline). O app continua abrindo e salvando localmente.

### Testar no celular (mesma rede Wi-Fi)

```bash
pnpm build
pnpm serve:lan     # escuta em 0.0.0.0 e imprime o IP da máquina
```

Abra `http://<ip-da-máquina>:5178` no smartphone. Em redes Windows, libere a porta 5178 para a sub-rede local (o script `scripts/open-firewall.ps1`, executado como administrador, cria essa regra) e mantenha o aparelho no mesmo Wi-Fi.

> **PWA no celular:** service worker, instalação e offline exigem **HTTPS** (ou `localhost`). Em `http://192.168.x.x` o app e o banco local funcionam normalmente, mas sem cache offline — o próprio app avisa isso em Ajustes → Aplicativo.

#### Instalar no Android (PWA completo) com HTTPS

A forma mais rápida é um túnel HTTPS temporário do Cloudflare (sem conta):

```bash
pnpm serve:lan    # terminal 1
pnpm tunnel       # terminal 2 — baixa o cloudflared e imprime a URL https://…trycloudflare.com
```

1. Abra a URL `https://…trycloudflare.com` no **Chrome do Android**.
2. Aguarde o app carregar e o service worker ativar (alguns segundos).
3. Menu **⋮ → Instalar app** (ou “Adicionar à tela inicial”).
4. Abra pelo ícone uma vez, aguarde o precache e teste em **modo avião** — o app deve abrir e continuar salvando localmente.

O túnel é temporário e fica público enquanto estiver ativo; os dados permanecem apenas no aparelho. Depois de instalado, o app continua abrindo offline mesmo com o túnel encerrado. Este repositório já está publicado em **GitHub Pages** (HTTPS permanente), então o túnel serve apenas para testar o servidor local.

> **Troca de endereço:** IndexedDB é isolado por origem. Dados criados em `http://192.168…` ou em um túnel antigo não aparecem em outro endereço. Exporte um backup JSON no endereço antigo (Ajustes → Dados) e importe no novo.

### Publicação (GitHub Pages)

- **Site:** https://mayatoaf.github.io/vitalis/
- **Repositório:** https://github.com/MayatoAF/vitalis
- `main` contém o código-fonte; `gh-pages` contém somente o build de `dist/`.
- O workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) compila e publica automaticamente a cada push em `main` (ou execução manual em Actions).

Para publicar manualmente: `pnpm build` e envie o conteúdo de `dist/` para a branch `gh-pages`.

Build alternativo sem Vite/Rollup (útil em ambientes restritos):

```bash
pnpm build:esbuild
```

## Verificação

```bash
pnpm typecheck    # TypeScript estrito
pnpm lint         # ESLint (React Hooks incluído)
pnpm test         # testes unitários do domínio (Vitest)
pnpm verify       # E2E via Chrome DevTools Protocol
pnpm audit:mobile # capturas e métricas em 390, 360 e paisagem
```

`pnpm verify` percorre o onboarding, registra água/glicemia/refeição, visita todas as telas, testa persistência, service worker, modo offline, layout mobile e tema claro — salvando 15 capturas e um relatório em `verification/`. `pnpm audit:mobile` mede overflow horizontal, alvos de toque e centralização das categorias, e salva as telas em `mobile-audit/`. Requer Chrome instalado (ajuste `CHROME_PATH` se necessário).

## Estrutura

```
src/
  components/   UI, ícones, gráficos SVG, sheets de registro, shell
  db/           tipos, IndexedDB, base de alimentos
  domain/       cálculos, seletores, datas, backup/CSV, demo
  pwa/          registro do service worker e instalação
  screens/      Hoje, Nutrição, Hidratação, Carboidratos, Glicemia, Progresso, Ajustes, Onboarding
  state/        contexto global, toasts, roteamento por hash
  three/        motor compartilhado e cenas
  styles/       design system (base, components, screens, responsive)
pwa/            template do service worker e plugin do Vite
scripts/        servidor estático, ícones, build alternativo, verificação
public/         manifest, ícones, favicon
```

## Dados e privacidade

- Tudo fica no aparelho; exporte um JSON em **Ajustes → Dados e privacidade** para backup.
- Importação valida cada registro antes de gravar (malformados são descartados e contados) e faz *merge* por `id`, então backups podem ser restaurados sem duplicar. Backups v1 e v2 são aceitos.
- CSV pronto para planilhas (separador `;`, BOM UTF-8).
- Ao limpar os dados do navegador, o banco local é apagado — mantenha backups.
- O app solicita armazenamento persistente ao concluir o onboarding.

## Novidades da v1.2

- **Base TACO completa:** 597 alimentos da Tabela Brasileira de Composição de Alimentos (NEPA/UNICAMP, 4ª ed. 2011, reproduzida com citação da fonte) + curados com porções caseiras = 695 alimentos offline, com sódio da tabela. Porções caseiras da POF/IBGE nos casamentos inequívocos e porções usuais por categoria nos demais. Gerador em `scripts/import-taco.mjs`.
- **Busca com ranking** (relevância + favoritos) e lista paginada; **receitas** com ingredientes e rendimento viram alimento da base; **leitor de código de barras** (câmera ou número, via Open Food Facts, salvo offline depois).
- **Diabetes:** ICR/ISF por refeição, tratamento de hipoglicemia guiado (regra 15-15 com timer e registro do episódio), lembrete e registro de insulina basal, **relatório para a consulta** (14/30 dias, imprimir/PDF) e **importação do CSV do LibreLink/sensor**.
- **Peso:** média móvel de 7 dias no gráfico e projeção de tendência/data da meta.
- **Robustez:** lembrete mensal de backup, testes da base e das novas funções (39), E2E no CI (`docs/ci-e2e.yml`).

## Novidades da v1.1

- **Bolus mais seguro:** insulina ativa automática, glicemia com idade, tetos de sanidade, confirmação de dose, trava de hipoglicemia e parâmetros que precisam ser confirmados como sendo do plano do usuário.
- **Registros editáveis e retroativos** (data/hora em todos os lançamentos), exclusão com desfazer.
- **Alimentos:** busca sem acento, recentes/frequentes, repetir ontem, refeições salvas, personalizados editáveis com açúcar/sódio, base atualizável sem perder favoritos.
- **Exercício** no balanço calórico e **lembretes locais** opt-in.
- **Performance:** telas, folhas e cenas 3D sob demanda; modo sem 3D.
- **Qualidade:** testes unitários do domínio, ESLint e CI com typecheck + lint + testes antes do deploy.

## Licença

Uso pessoal e educativo. Os valores da base TACO são os da tabela oficial (NEPA/UNICAMP, 4ª ed. 2011); porções caseiras e alimentos curados são aproximações e podem variar por marca e preparo.
