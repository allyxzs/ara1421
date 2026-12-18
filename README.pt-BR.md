<p align="center"><img src="assets/demo.gif" alt="ARA 1421 demo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="ARA 1421 logo" width="120"></p>

# ARA 1421 — CubeSat Designer

**Massa, energia e orçamento de enlace do CubeSat equilibrados antes de cortar metal — só na sua máquina.**

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![CI](https://github.com/allyxzs/ara1421/actions/workflows/ci.yml/badge.svg)

## O que faz

O ARA 1421 equilibra o projeto de um CubeSat: massa e volume totais contra o envelope do tamanho em U (cerca de 2 kg por U), potência média contra a entrada solar na fração iluminada da órbita, energia de bateria necessária no eclipse e um orçamento de enlace UHF com perda de espaço livre. Cada margem aparece em números claros para a equipe iterar antes de comprar hardware.

- Orçamento de massa/volume vs envelope em U com meta de 20% de margem
- Balanço de potência médio orbital e dimensionamento de bateria no eclipse
- Orçamento de enlace em espaço livre com margem em dB
- CLI + API JSON local, demonstração determinística offline
- Trilingual interface EN (default) / PT / ES with saved preference

## Interface

![ARA 1421](assets/print.png)

## Gráfico gerado pelo próprio código

![chart](assets/grafico.svg)

## Rodar localmente

Sem dependências externas. Só biblioteca padrão. (Node 22+ type stripping, zero dependencies)

```bash
./bin/ara1421 demo
./bin/ara1421 design exemplo/cubesat.json
./bin/ara1421 grafico assets/grafico.svg
./bin/ara1421 serve   # http://127.0.0.1:14210
make check
```

## Demonstração determinística

```text
ARA 1421 — CubeSat Designer (demo, 2026-12-18)
- Structure          0.31 kg  0.0 W  19.6%  ok
- EPS + battery      0.38 kg  0.4 W  24.1%  ok
- OBC + ADCS         0.29 kg  1.6 W  18.4%  ok
- Payload camera     0.42 kg  2.5 W  26.6%  ok
- UHF radio          0.18 kg  1.2 W  11.4%  ok
5 modules · total mass 1.58 kg / 6 kg · power margin 5.46 W · link margin 8.2 dB
```

## Exemplo de entrada

Dados fictícios e fixos (data de referência 2026-12-18), totalmente offline. Veja [`exemplo/`](exemplo/).

## API local

| Method | Route | Descrição |
|---|---|---|
| GET | `/api/health` | `{"ok":true,"agente":"ara1421","porta":14210}` — verificação de saúde |
| GET | `/api/demo` | dados determinísticos da demonstração |
| POST | `/api/design` | calcula a partir de um objeto JSON (ou `{"items":[...]}`) |

## Testes

```bash
make check
```

Os testes cobrem a matemática de massa/energia/enlace contra valores calculados à mão, vereditos de margem, o handler HTTP, a página trilíngue (mesmas chaves i18n em EN/PT/ES) e os três READMEs linkados.

## Privacidade

Tudo roda na sua máquina: o servidor escuta só em `127.0.0.1`, sem telemetria, sem CDN e sem chamada de rede externa. Suas entradas nunca saem do computador.

## Limites honestos

Dimensionamento de primeira ordem apenas: sem análise térmica, estrutural, de radiação ou regulatória, a entrada solar é um número médio único e o orçamento de enlace ignora atmosfera, apontamento e polarização. Valide sempre contra a especificação CubeSat do seu provedor de lançamento e a coordenação nacional de frequências antes do voo.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
