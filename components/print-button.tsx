"use client"

import { Button } from "@/components/ui/button"

export function PrintButton() {
  return (
    <Button type="button" className="h-9 print:hidden" onClick={() => window.print()}>
      Imprimir o guardar PDF
    </Button>
  )
}
