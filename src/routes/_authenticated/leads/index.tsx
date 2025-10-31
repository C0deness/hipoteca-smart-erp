import { createFileRoute } from '@tanstack/react-router'
import { LeadsSection } from '@/features/clients/components/leads-section'
import { UnifiedHeader } from '@/components/layout/unified-header'
import { Main } from '@/components/layout/main'

export const Route = createFileRoute('/_authenticated/leads/')({
  component: Leads,
})

function Leads() {
  return (
    <>
      <UnifiedHeader />
      <Main>
        <LeadsSection />
      </Main>
    </>
  )
}