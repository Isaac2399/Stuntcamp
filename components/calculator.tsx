"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SCENARIOS, TANDA, TICKETS, settle, usd, type ScenarioId } from "@/lib/tanda"

export function Calculator() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("base")
  const [deposit, setDeposit] = useState(50)
  const [raised, setRaised] = useState<number>(TANDA.poolCap)
  const [custom, setCustom] = useState("")

  const scenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[1]
  const result = useMemo(
    () => settle(scenario.sale, deposit, raised),
    [scenario.sale, deposit, raised],
  )

  function chooseTicket(amount: number) {
    setDeposit(amount)
    setCustom("")
    if (amount > raised) setRaised(amount)
  }

  function chooseRaised(amount: number) {
    setRaised(Math.max(amount, deposit))
  }

  function applyCustom(value: string) {
    setCustom(value)
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return
    const next = Math.min(TANDA.poolCap, Math.max(0, parsed))
    setDeposit(next)
    if (next > raised) setRaised(next)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Si aportas
        </p>
        <h2 className="font-heading mt-1 text-2xl text-foreground">
          Qué vuelve según la venta
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Los montos son antes de la comisión del escrow y antes del costo de
          cambiar los colones a USDC. Nada de esto es una ganancia prometida.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Escenario de venta">
        {SCENARIOS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="lg"
            variant={item.id === scenarioId ? "default" : "outline"}
            className="h-9"
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
            <span className="text-xs opacity-80">{usd(item.sale)}</span>
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{scenario.note}</p>

      <div>
        <p className="mb-2 text-sm font-medium">Tu depósito</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Monto del depósito">
          {TICKETS.map((amount) => (
            <Button
              key={amount}
              type="button"
              size="lg"
              variant={deposit === amount && custom === "" ? "default" : "outline"}
              className="h-10 min-w-16"
              onClick={() => chooseTicket(amount)}
            >
              {usd(amount)}
            </Button>
          ))}
        </div>
        <label className="mt-3 block text-sm text-muted-foreground" htmlFor="custom-deposit">
          Otro monto, hasta {usd(TANDA.poolCap)}
        </label>
        <Input
          id="custom-deposit"
          className="mt-1 h-10"
          inputMode="decimal"
          placeholder="50"
          value={custom}
          onChange={(event) => applyCustom(event.target.value)}
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Si la bolsa llega a</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="USDC que entran en la bolsa">
          {[400, 700, 1000].map((amount) => (
            <Button
              key={amount}
              type="button"
              size="lg"
              variant={result.raised === amount ? "secondary" : "outline"}
              className="h-9"
              onClick={() => chooseRaised(amount)}
            >
              {usd(amount)}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-primary px-4 py-4 text-primary-foreground">
        <p className="text-xs tracking-[0.14em] uppercase opacity-80">Recibes</p>
        <p className="font-heading mt-1 text-4xl">{usd(result.payout)}</p>
        <p className="mt-2 text-sm leading-relaxed opacity-90">
          {result.mode === "utilidad"
            ? `${usd(result.deposit)} de capital y ${usd(result.profit)} de utilidad.`
            : `${usd(result.payout)} de lo recuperado. La utilidad es cero.`}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-muted px-3 py-3">
          <dt className="text-muted-foreground">Se libera al confirmar la siembra</dt>
          <dd className="mt-1 text-lg font-medium">{usd(result.releasedNow)}</dd>
        </div>
        <div className="rounded-lg bg-muted px-3 py-3">
          <dt className="text-muted-foreground">Queda en escrow hasta el reparto</dt>
          <dd className="mt-1 text-lg font-medium">{usd(result.heldForLater)}</dd>
        </div>
        <div className="rounded-lg bg-muted px-3 py-3">
          <dt className="text-muted-foreground">Al agricultor, de la venta</dt>
          <dd className="mt-1 text-lg font-medium">{usd(result.farmerFromSale)}</dd>
        </div>
        <div className="rounded-lg bg-muted px-3 py-3">
          <dt className="text-muted-foreground">Utilidad suya en este escenario</dt>
          <dd className="mt-1 text-lg font-medium">{usd(result.farmerProfit)}</dd>
        </div>
      </dl>

      {result.raised < TANDA.poolCap ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Aunque entren {usd(result.raised)}, tus {usd(result.deposit)} siguen siendo{" "}
          {((result.deposit / TANDA.poolCap) * 100).toFixed(1).replace(/\.0$/, "")}% de
          la meta de {usd(TANDA.poolCap)}. La parte que nadie compra se queda con el
          agricultor.
        </p>
      ) : null}

      <Badge variant={result.mode === "utilidad" ? "secondary" : "destructive"}>
        {result.mode === "utilidad" ? "Hay utilidad para repartir" : "Contingencia"}
      </Badge>
    </div>
  )
}
