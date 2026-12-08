import { TANDA, usd } from "@/lib/tanda"

export const CLAUSES = [
  `Esta tanda es de ${TANDA.crop.toLowerCase()} sembrado el ${TANDA.plantedLabel} en ${TANDA.place}. El agricultor ya pagó ${usd(TANDA.farmerCost)}.`,
  `Se ofrece como máximo ${usd(TANDA.poolCap)} en USDC. Cada depósito compra una parte de esa siembra. Lo que nadie deposite sigue siendo del agricultor.`,
  `Los montos de referencia son $20, $30 y $50. Cincuenta dólares son el 5% de los ${usd(TANDA.poolCap)}, aunque entre menos dinero.`,
  "De cada depósito, el 40% se libera al agricultor cuando el panel confirma la siembra. El 60% permanece en el escrow de Trustless Work hasta el reparto.",
  "La venta llega en colones. El agricultor los cambia a USDC. En el panel quedan el monto en colones, la tasa de ese cambio y el USDC depositado.",
  "Si el USDC de la venta supera los $2,000, la diferencia es utilidad. El 40% de esa utilidad corresponde a los $1,000 ofrecidos y se reparte según el depósito de cada quien. El resto queda para el agricultor.",
  "Si la venta no cubre los $2,000, no hay utilidad. Cada quien recupera en proporción al capital que tenía en riesgo. El 60% retenido se usa primero para completar a quienes depositaron.",
  "La participación se puede pasar a otra dirección de Stellar. El derecho sigue igual y no se pacta otro precio.",
  "El panel muestra los hitos siguientes y avisa por correo cuando uno se confirma.",
]
