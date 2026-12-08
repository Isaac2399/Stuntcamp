# Stuntcamp

Acuerdo de la primera tanda: chayote sembrado el 6 de diciembre de 2026 en Pejibaye de Pérez Zeledón.

El agricultor ya pagó $2,000. La venta esperada es de unos $2,300. Se ofrecen como máximo $1,000 en USDC. El 40% de cada depósito se libera al confirmar la siembra y el 60% espera a que la venta en colones esté cambiada a USDC. Si hay utilidad, el 60% es del agricultor y el 40% se reparte entre quienes depositaron, según su parte de esos $1,000.

El USDC lo mueve el contrato Soroban en `contracts/tanda`. La página explica la tanda y calcula el mismo reparto. Todavía no está desplegado: falta la dirección Stellar del agricultor.

## Probar el contrato

```bash
cargo test -p tanda
```

Los cinco tests cubren la venta de $2,300, un pool incompleto, una venta de $1,600 y el paso de una participación a otra dirección.

## Cómo verlo en tu máquina

En la carpeta del repositorio:

```bash
git pull
npm install
npm run dev
```

Abre la dirección que imprime Next.js.

- `/` es la tanda: el resumen, los hitos y la calculadora.
- `/contrato` es el texto del contrato. Desde ahí se puede imprimir o guardar como PDF.

```bash
npm run check
npm run lint
```
