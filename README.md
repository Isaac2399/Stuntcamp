# Stuntcamp

Acuerdo de la primera tanda: chayote sembrado el 6 de diciembre de 2026 en Pejibaye de Pérez Zeledón.

El agricultor ya pagó $2,000. La venta esperada es de unos $2,300. Se ofrecen como máximo $1,000 en USDC. El 40% de cada depósito se libera al confirmar la siembra y el 60% espera a que la venta en colones esté cambiada a USDC. Si hay utilidad, el 60% es del agricultor y el 40% se reparte entre quienes depositaron, según su parte de esos $1,000.

La página muestra el acuerdo, los hitos y una calculadora de escenarios. El depósito en Trustless Work todavía no está conectado.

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
