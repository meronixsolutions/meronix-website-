import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/LegalPage'
import { Placeholder } from '@/components/ui/Placeholder'
import { getSiteSettings } from '@/server/repositories/content'

export const metadata: Metadata = { title: 'Website Terms of Use', description: 'Terms that apply to using the Meronix Solutions website.', alternates: { canonical: '/terms' } }

export default async function TermsPage() {
  const s = await getSiteSettings()
  const p = s.showPlaceholders
  return (
    <LegalPage
      title="Terms of use"
      path="/terms"
      lead="The terms that apply when you use this website. Any work we do together is covered by a separate written agreement."
      updated="2026-12-18"
      showPlaceholders={p}
      sections={[
        { id: 'about', title: 'About these terms', body: <p>These terms apply to your use of this website, operated by Meronix Solutions (<Placeholder show={p} label="Legal entity name and registration details" />). By using the site you accept them.</p> },
        {
          id: 'content',
          title: 'Information on this site',
          body: (
            <>
              <p>Articles, tools and assistant answers on this site are general information, not professional advice for your specific situation. Results from marketing and business activity depend on many factors, and nothing on this site is a promise or guarantee of any particular outcome.</p>
              <p>The growth assessment is a simple self-assessment based only on your answers. Case studies marked as demonstrations describe hypothetical businesses and are not records of client work.</p>
            </>
          ),
        },
        { id: 'assistant', title: 'The assistant', body: <p>The website assistant can make mistakes. Please confirm anything important with our team via the <Link href="/contact">contact page</Link>.</p> },
        { id: 'ip', title: 'Intellectual property', body: <p>The content, design, code and brand assets of this website belong to Meronix Solutions or its licensors. You may share links and quote short extracts with attribution. Please ask before reusing anything else.</p> },
        { id: 'use', title: 'Acceptable use', body: <p>Do not misuse the site: no attempts to break its security, overload it, submit spam or automated requests, or use it for anything unlawful.</p> },
        { id: 'links', title: 'Links to other sites', body: <p>We are not responsible for the content of external websites we link to.</p> },
        { id: 'liability', title: 'Liability', body: <p>We work to keep the site accurate and available but cannot guarantee it will always be either. To the extent permitted by law, we are not liable for losses arising from use of the site. Nothing here limits liability that cannot be limited by law.</p> },
        { id: 'law', title: 'Governing law', body: <p><Placeholder show={p} label="Governing law and jurisdiction (to be confirmed by legal adviser)" /></p> },
      ]}
    />
  )
}
