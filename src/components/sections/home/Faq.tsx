import { FaqList } from '@/components/ui/Accordion'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import type { Faq as FaqItem } from '@/lib/content/schemas'

export function Faq({ faqs, index = '10', title = 'Questions, answered plainly.' }: { faqs: FaqItem[]; index?: string; title?: string }) {
  return (
    <Section labelledBy="faq-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow index={index}>FAQ</Eyebrow>
          <SplitHeadline id="faq-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={[title]} />
        </div>
        <FaqList faqs={faqs} className="lg:col-span-8" />
      </div>
    </Section>
  )
}
