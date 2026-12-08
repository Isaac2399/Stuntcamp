import Link from "next/link"

const links = [
  { href: "/", label: "La tanda" },
  { href: "/contrato", label: "El contrato" },
]

export function SiteNav({ current }: { current: "/" | "/contrato" }) {
  return (
    <nav className="flex flex-wrap gap-2 print:hidden" aria-label="Secciones">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={
            link.href === current
              ? "rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground"
              : "rounded-full bg-card px-3 py-1.5 text-sm ring-1 ring-foreground/10"
          }
          aria-current={link.href === current ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
