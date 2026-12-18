<p align="center"><img src="assets/demo.gif" alt="ARA 1421 demo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="ARA 1421 logo" width="120"></p>

# ARA 1421 — CubeSat Designer

**Masa, energía y presupuesto de enlace del CubeSat equilibrados antes de cortar metal — solo en tu máquina.**

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![CI](https://github.com/allyxzs/ara1421/actions/workflows/ci.yml/badge.svg)

## Qué hace

ARA 1421 equilibra el diseño de un CubeSat: masa y volumen totales contra el envolvente del tamaño en U (unos 2 kg por U), potencia media contra la entrada solar en la fracción iluminada de la órbita, energía de batería necesaria en eclipse y un presupuesto de enlace UHF con pérdida de espacio libre. Cada margen se muestra en números claros para iterar antes de comprar hardware.

- Presupuesto de masa/volumen vs envolvente en U con meta de 20% de margen
- Balance de potencia medio orbital y batería para el eclipse
- Presupuesto de enlace en espacio libre con margen en dB
- CLI + API JSON local, demostración determinista sin conexión
- Trilingual interface EN (default) / PT / ES with saved preference

## Interfaz

![ARA 1421](assets/print.png)

## Gráfico generado por el propio código

![chart](assets/grafico.svg)

## Ejecutar localmente

Sin dependencias externas. Solo biblioteca estándar. (Node 22+ type stripping, zero dependencies)

```bash
./bin/ara1421 demo
./bin/ara1421 design exemplo/cubesat.json
./bin/ara1421 grafico assets/grafico.svg
./bin/ara1421 serve   # http://127.0.0.1:14210
make check
```

## Demostración determinista

```text
ARA 1421 — CubeSat Designer (demo, 2026-12-18)
- Structure          0.31 kg  0.0 W  19.6%  ok
- EPS + battery      0.38 kg  0.4 W  24.1%  ok
- OBC + ADCS         0.29 kg  1.6 W  18.4%  ok
- Payload camera     0.42 kg  2.5 W  26.6%  ok
- UHF radio          0.18 kg  1.2 W  11.4%  ok
5 modules · total mass 1.58 kg / 6 kg · power margin 5.46 W · link margin 8.2 dB
```

## Ejemplo de entrada

Datos ficticios y fijos (fecha de referencia 2026-12-18), totalmente sin conexión. Mira [`exemplo/`](exemplo/).

## API local

| Method | Route | Descripción |
|---|---|---|
| GET | `/api/health` | `{"ok":true,"agente":"ara1421","porta":14210}` — comprobación de estado |
| GET | `/api/demo` | datos deterministas de la demostración |
| POST | `/api/design` | calcula desde un objeto JSON (o `{"items":[...]}`) |

## Pruebas

```bash
make check
```

Las pruebas cubren la matemática de masa/energía/enlace contra valores calculados a mano, veredictos de margen, el handler HTTP, la página trilingüe (mismas claves i18n en EN/PT/ES) y los tres README enlazados.

## Privacidad

Todo corre en tu máquina: el servidor escucha solo en `127.0.0.1`, sin telemetría, sin CDN y sin llamadas de red externas. Tus datos nunca salen de la computadora.

## Límites honestos

Dimensionamiento de primer orden solamente: sin análisis térmico, estructural, de radiación ni regulatorio, la entrada solar es un número medio único y el presupuesto de enlace ignora atmósfera, apuntamiento y polarización. Valida siempre contra la especificación CubeSat de tu proveedor de lanzamiento y la coordinación nacional de frecuencias antes del vuelo.

## Licencia

MIT © 2026 allyxzs. Mira [LICENSE](LICENSE).
