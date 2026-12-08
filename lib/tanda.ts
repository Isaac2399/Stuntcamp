export const TANDA = {
  crop: "Chayote",
  place: "Pejibaye de Pérez Zeledón",
  plantedLabel: "6 de diciembre de 2026",
  farmerCost: 2000,
  poolCap: 1000,
  expectedSale: 2300,
  releaseNow: 0.4,
  releaseLater: 0.6,
  investorProfitShare: 0.4,
  farmerProfitShare: 0.6,
} as const

export const SCENARIOS = [
  {
    id: "conservador",
    label: "Conservador",
    sale: 1600,
    note: "La venta no cubre los $2,000. No hay utilidad.",
  },
  {
    id: "base",
    label: "Base",
    sale: 2300,
    note: "La venta que se espera, cerca de $2,300.",
  },
  {
    id: "optimista",
    label: "Optimista",
    sale: 2800,
    note: "La venta queda por encima de lo esperado.",
  },
] as const

export const TICKETS = [20, 30, 50] as const

export type ScenarioId = (typeof SCENARIOS)[number]["id"]

export type Settlement = {
  sale: number
  deposit: number
  raised: number
  net: number
  mode: "utilidad" | "contingencia"
  profit: number
  payout: number
  investorProfitPool: number
  farmerProfit: number
  farmerUnsoldCost: number
  farmerFromSale: number
  releasedNow: number
  heldForLater: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

// Misma fórmula que contracts/tanda: capital de vuelta más el 40% de la utilidad,
// medido sobre el tope de $1,000. Si la venta no cubre el costo, cada depósito
// recupera venta * depósito / 2000.
export function settle(
  sale: number,
  deposit: number,
  raised: number = TANDA.poolCap,
): Settlement {
  const safeDeposit = round2(clamp(deposit, 0, TANDA.poolCap))
  const safeRaised = round2(clamp(raised, safeDeposit, TANDA.poolCap))
  const net = round2(sale - TANDA.farmerCost)
  const releasedNow = round2(safeDeposit * TANDA.releaseNow)
  const heldForLater = round2(safeDeposit * TANDA.releaseLater)
  const farmerUnsoldCost = round2(TANDA.farmerCost - safeRaised)

  if (net > 0) {
    const profit = round2(
      net * TANDA.investorProfitShare * (safeDeposit / TANDA.poolCap),
    )
    const investorProfitPool = round2(
      net * TANDA.investorProfitShare * (safeRaised / TANDA.poolCap),
    )
    const farmerProfit = round2(net - investorProfitPool)
    return {
      sale,
      deposit: safeDeposit,
      raised: safeRaised,
      net,
      mode: "utilidad",
      profit,
      payout: round2(safeDeposit + profit),
      investorProfitPool,
      farmerProfit,
      farmerUnsoldCost,
      farmerFromSale: round2(farmerUnsoldCost + farmerProfit),
      releasedNow,
      heldForLater,
    }
  }

  const payout = round2(sale * (safeDeposit / TANDA.farmerCost))
  const investorRecovery = round2(sale * (safeRaised / TANDA.farmerCost))
  const farmerFromSale = round2(sale - investorRecovery)

  return {
    sale,
    deposit: safeDeposit,
    raised: safeRaised,
    net,
    mode: "contingencia",
    profit: 0,
    payout,
    investorProfitPool: 0,
    farmerProfit: 0,
    farmerUnsoldCost,
    farmerFromSale,
    releasedNow,
    heldForLater,
  }
}

export function usd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)
}
