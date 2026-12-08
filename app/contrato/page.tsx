import type { Metadata } from "next"
import Link from "next/link"
import { PrintButton } from "@/components/print-button"
import { SiteNav } from "@/components/site-nav"
import { CLAUSES } from "@/lib/agreement"
import { TANDA, usd } from "@/lib/tanda"

export const metadata: Metadata = {
  title: "Contrato de la tanda de chayote",
  description:
    "Texto del acuerdo de la tanda de chayote en Pejibaye de Pérez Zeledón.",
}

const facts = [
  ["Cultivo", TANDA.crop],
  ["Lugar", TANDA.place],
  ["Siembra", TANDA.plantedLabel],
  ["Agricultor", "Por confirmar"],
  ["Costo ya pagado", usd(TANDA.farmerCost)],
  ["Venta esperada", `Cerca de ${usd(TANDA.expectedSale)}`],
  ["Máximo a depositar", `${usd(TANDA.poolCap)} en USDC`],
  ["Fecha de venta", "Por confirmar"],
]

export default function ContratoPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <SiteNav current="/contrato" />
        <PrintButton />
      </div>

      <article className="bg-card px-5 py-8 ring-1 ring-foreground/10 sm:px-10 sm:py-12 print:ring-0">
        <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
          Stuntcamp · Tanda 01
        </p>
        <h1 className="font-heading mt-3 text-4xl leading-tight">
          Contrato de la tanda de chayote
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          El contrato que se ejecuta es un contrato Soroban en Stellar, en{" "}
          <span className="font-medium text-foreground">contracts/tanda</span>. Quien
          deposita USDC llama a <span className="font-medium text-foreground">deposit</span>.
          El agricultor llama a{" "}
          <span className="font-medium text-foreground">confirm_planting</span> y ahí sale
          el 40%. Cuando los colones de la venta ya son USDC,{" "}
          <span className="font-medium text-foreground">deposit_sale</span> guarda ese monto
          y <span className="font-medium text-foreground">settle</span> cierra la tanda.
          Cada participación cobra con <span className="font-medium text-foreground">claim</span>.
          Pasarla a otra dirección es{" "}
          <span className="font-medium text-foreground">transfer_share</span>, sin otro precio.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Aún no está desplegado. Falta la dirección Stellar del agricultor. No es una
          escritura ni una inscripción en el Registro Nacional.
        </p>

        <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs tracking-wide text-muted-foreground uppercase">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <h2 className="font-heading mt-8 text-2xl">Cláusulas</h2>
        <ol className="mt-4 flex flex-col gap-4">
          {CLAUSES.map((clause, index) => (
            <li key={clause} className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-relaxed">
              <span className="font-heading text-lg text-primary">{index + 1}</span>
              <span>{clause}</span>
            </li>
          ))}
        </ol>

        <h2 className="font-heading mt-10 text-2xl">Firmas</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Todavía no hay firma. El nombre del agricultor sigue por confirmar.
        </p>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <div>
            <div className="h-16 border-b border-foreground/40" />
            <p className="mt-2 text-sm font-medium">Agricultor</p>
            <p className="text-sm text-muted-foreground">Nombre por confirmar</p>
          </div>
          <div>
            <div className="h-16 border-b border-foreground/40" />
            <p className="mt-2 text-sm font-medium">Quien deposita</p>
            <p className="text-sm text-muted-foreground">Dirección de Stellar</p>
          </div>
        </div>
      </article>

      <p className="mt-6 text-sm text-muted-foreground print:hidden">
        <Link href="/" className="underline underline-offset-4">
          Volver a la tanda y la calculadora
        </Link>
      </p>
    </main>
  )
}
