import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/LegalPage'
import { Placeholder } from '@/components/ui/Placeholder'
import { getSiteSettings } from '@/server/repositories/content'

export const metadata: Metadata = { title: 'Privacy Policy', description: 'How Meronix Solutions collects, uses and protects personal data on this website.', alternates: { canonical: '/privacy' } }

export default async function PrivacyPage() {
  const s = await getSiteSettings()
  const p = s.showPlaceholders
  const contact = s.contactEmail ? <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> : <Placeholder show={p} label="Privacy contact email" />
  return (
    <LegalPage
      title="Privacy policy"
      path="/privacy"
      lead="What we collect when you use this website, why, and what you can ask us to do with it. Written in plain language."
      updated="2026-12-18"
      showPlaceholders={p}
      sections={[
        {
          id: 'who',
          title: 'Who we are',
          body: (
            <p>
              This website is operated by Meronix Solutions, headquartered in Pune, Maharashtra, India (registered business details: <Placeholder show={p} label="Legal entity name and registration details" />). For any privacy question, contact {contact}.
            </p>
          ),
        },
        {
          id: 'collect',
          title: 'What we collect',
          body: (
            <>
              <p>
                <strong>Information you give us.</strong> When you request a consultation, send a message, build a project brief or send your growth assessment, we collect what you enter: usually your name, email address, company, country and optionally your website and phone number, along with what you tell us about your business. We only receive assessment answers if you choose to send them.
              </p>
              <p>
                <strong>Newsletter.</strong> If you subscribe, we store your email address and whether you have confirmed. Nobody is subscribed until they click the confirmation link we email.
              </p>
              <p>
                <strong>Technical information.</strong> To protect our forms from abuse, we keep a one-way, daily-changing hash of your IP address (not the address itself) and your browser’s user agent with each submission. Our first-party analytics record which pages are viewed, the referring website’s domain and a broad device type. They use no cookies, store no IP addresses or identifiers, and are switched off if your browser sends Do Not Track or Global Privacy Control.
              </p>
              <p>
                <strong>Preferences on your device.</strong> If you choose a region, it is stored in your browser’s local storage so prices and phone formats match it. It is not sent to us.
              </p>
            </>
          ),
        },
        {
          id: 'use',
          title: 'How we use it',
          body: (
            <ul>
              <li>To reply to your inquiry and, if you wish, discuss working together (our legitimate interest in responding to requests you make, or steps before a contract).</li>
              <li>To send the newsletter if you have confirmed your subscription (your consent, which you can withdraw at any time).</li>
              <li>To keep the website secure and prevent spam (legitimate interest).</li>
              <li>To understand which pages are useful, in aggregate (legitimate interest).</li>
            </ul>
          ),
        },
        {
          id: 'assistant',
          title: 'The website assistant',
          body: (
            <p>
              The assistant answers questions about Meronix. When it is powered by an AI model, your messages are sent to our AI provider, Anthropic, to generate replies; Meronix does not store the conversation. When it runs as a guided assistant, answers come from a fixed set we have written and your messages are not stored. Please do not share sensitive information in the chat.
            </p>
          ),
        },
        {
          id: 'sharing',
          title: 'Who we share it with',
          body: (
            <>
              <p>We do not sell personal data. We use a small number of service providers to run the website, each only for its purpose:</p>
              <ul>
                <li>Hosting and database: <Placeholder show={p} label="Hosting provider and region" /></li>
                <li>Email delivery for form notifications and the newsletter: <Placeholder show={p} label="Email provider (for example Resend)" /></li>
                <li>AI provider for the assistant, when enabled: Anthropic</li>
              </ul>
              <p>Some providers may process data outside your country. Where required, we rely on appropriate safeguards for international transfers.</p>
            </>
          ),
        },
        {
          id: 'retention',
          title: 'How long we keep it',
          body: (
            <p>
              We keep inquiries for as long as needed to respond and for our ordinary business records (<Placeholder show={p} label="Retention period, e.g. 24 months" />), newsletter records until you unsubscribe, and analytics events for <Placeholder show={p} label="Analytics retention period" />.
            </p>
          ),
        },
        {
          id: 'rights',
          title: 'Your rights',
          body: (
            <p>
              Depending on where you live, including under India’s Digital Personal Data Protection Act, the UK GDPR and the EU GDPR, you may have rights to access, correct, delete or object to the use of your personal data, and to withdraw consent. To make a request, contact {contact}. You can also complain to your local data protection authority.
            </p>
          ),
        },
        {
          id: 'cookies',
          title: 'Cookies',
          body: (
            <p>
              The public website does not use advertising or tracking cookies. See the <Link href="/cookies">cookie notice</Link> for details.
            </p>
          ),
        },
        { id: 'changes', title: 'Changes', body: <p>If we change this policy, we will update this page and the date at the top.</p> },
      ]}
    />
  )
}
