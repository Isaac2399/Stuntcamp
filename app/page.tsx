import { Calculator } from "@/components/calculator"
import { Badge } from "@/components/ui/badge"
import { TANDA, usd } from "@/lib/tanda"

const clauses = [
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

const milestones = [
  {
    title: "Siembra",
    when: TANDA.plantedLabel,
    detail: "Ya está hecha. Al confirmarla en el panel se libera el 40% de cada depósito.",
    money: "Mueve dinero",
  },
  {
    title: "Cultivo",
    when: "Mitad del ciclo",
    detail: "Una foto en el panel da fe de que el chayote sigue. Este hito no mueve dinero.",
    money: "Solo se mira",
  },
  {
    title: "Cosecha",
    when: "Fecha por confirmar",
    detail: "Se anota que el chayote se cosechó. La fecha de la primera venta todavía no está puesta.",
    money: "Solo se mira",
  },
  {
    title: "Venta en colones",
    when: "Cuando se cobre",
    detail: "Se registra el monto en colones que pagó quien compró la cosecha.",
    money: "Solo se mira",
  },
  {
    title: "Cambio a USDC y reparto",
    when: "Al depositar el USDC",
    detail: "Con ese USDC se devuelve el capital y, si sobra, la utilidad. Ahí se suelta el 60% que seguía en escrow.",
    money: "Mueve dinero",
  },
]

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-primary uppercase">
            Stuntcamp · Tanda 01
          </p>
          <h1 className="font-heading mt-2 text-4xl leading-tight text-foreground sm:text-5xl">
            Acuerdo del chayote
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
            {TANDA.place}. El agricultor ya pagó el ciclo y sembró el {TANDA.plantedLabel}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Siembra hecha</Badge>
          <Badge variant="secondary">Solo USDC</Badge>
          <Badge variant="outline">Campaña abierta</Badge>
        </div>
      </header>

      <section className="rounded-2xl border border-amber-700/30 bg-accent px-4 py-4 text-sm leading-relaxed text-accent-foreground sm:px-5">
        El depósito todavía no está abierto. Faltan el nombre del agricultor, la fecha de
        la venta y la conexión con Trustless Work. Esta página es el acuerdo, para leerlo
        y probar los números. No es una escritura ni una inscripción en el Registro Nacional.
      </section>

      <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <article className="rounded-2xl bg-card px-5 py-6 ring-1 ring-foreground/10 sm:px-8">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Contrato de la tanda
          </p>
          <h2 className="font-heading mt-2 text-3xl">Chayote en Pejibaye</h2>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Agricultor</dt>
              <dd className="font-medium">Por confirmar</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Lugar</dt>
              <dd className="font-medium">{TANDA.place}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Costo ya pagado</dt>
              <dd className="font-medium">{usd(TANDA.farmerCost)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Venta esperada</dt>
              <dd className="font-medium">Cerca de {usd(TANDA.expectedSale)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Máximo en USDC</dt>
              <dd className="font-medium">{usd(TANDA.poolCap)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Fecha de venta</dt>
              <dd className="font-medium">Por confirmar</dd>
            </div>
          </dl>

          <div className="mt-6" aria-hidden="true">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>Costo de {usd(TANDA.farmerCost)}</span>
              <span>Mitad en oferta</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              <div className="w-1/2 bg-primary" />
              <div className="w-1/2 bg-amber-800/70" />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span>{usd(TANDA.poolCap)} se pueden depositar</span>
              <span>{usd(TANDA.farmerCost - TANDA.poolCap)} siguen del agricultor</span>
            </div>
          </div>

          <ol className="mt-6 flex flex-col gap-4">
            {clauses.map((clause, index) => (
              <li key={clause} className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-relaxed">
                <span className="font-heading text-lg text-primary">{index + 1}</span>
                <span>{clause}</span>
              </li>
            ))}
          </ol>
        </article>

        <aside className="rounded-2xl bg-card px-5 py-6 ring-1 ring-foreground/10 sm:px-6 lg:sticky lg:top-6">
          <Calculator />
        </aside>
      </section>

      <section>
        <h2 className="font-heading text-3xl">Hitos que se ven en el panel</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Quien participa ve el siguiente paso. El aviso sale por correo cuando un hito
          se confirma. Dos hitos mueven USDC. Los otros dejan constancia.
        </p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {milestones.map((step, index) => (
            <li key={step.title} className="flex flex-col rounded-xl bg-card px-4 py-4 ring-1 ring-foreground/10">
              <span className="text-xs text-muted-foreground">0{index + 1}</span>
              <h3 className="font-heading mt-2 text-xl">{step.title}</h3>
              <p className="mt-1 text-sm font-medium text-primary">{step.when}</p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
              <p className="mt-3 text-xs font-medium tracking-wide uppercase">{step.money}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 rounded-2xl bg-foreground px-5 py-6 text-background sm:grid-cols-3 sm:px-8">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase opacity-70">Entra</p>
          <p className="font-heading mt-2 text-2xl">USDC al escrow</p>
          <p className="mt-2 text-sm leading-relaxed opacity-80">
            Trustless Work custodia el depósito en Stellar. Primero en testnet.
          </p>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] uppercase opacity-70">Se suelta</p>
          <p className="font-heading mt-2 text-2xl">40% y después 60%</p>
          <p className="mt-2 text-sm leading-relaxed opacity-80">
            El 40% sale al confirmar la siembra. El 60% espera la venta cambiada a USDC.
          </p>
        </div>
        <div>
          <p className="text-xs tracking-[0.16em] uppercase opacity-70">Se reparte</p>
          <p className="font-heading mt-2 text-2xl">Capital y, si sobra, utilidad</p>
          <p className="mt-2 text-sm leading-relaxed opacity-80">
            60% de la utilidad para el agricultor. 40% para quienes depositaron, según su parte de los $1,000.
          </p>
        </div>
      </section>
    </main>
  )
}
