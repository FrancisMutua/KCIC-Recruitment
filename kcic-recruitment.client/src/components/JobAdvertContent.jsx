import { IconCheck, IconExternalLink, IconInfoCircle } from "@tabler/icons-react";
import { advertLines, fixText } from "../lib/jobAdvert";
import { applicationSteps, organization } from "../content/organization";

function Section({ title, children }) {
  return <section className="space-y-3">
    <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
    {children}
  </section>;
}

/** A bulleted list from BC lines; hidden when empty. */
export function ListSection({ title, rows }) {
  const lines = advertLines(rows);
  if (!lines.length) return null;
  return <Section title={title}>
    <ul className="space-y-2.5">
      {lines.map((line, index) => <li key={`${index}-${line}`} className="flex gap-3 text-slate-700">
        <IconCheck size={18} className="mt-0.5 shrink-0 text-brand-green-600" aria-hidden="true" />
        <span className="whitespace-pre-wrap leading-relaxed">{line}</span>
      </li>)}
    </ul>
  </Section>;
}

export function TextSection({ title, text }) {
  const value = fixText(text).trim();
  if (!value) return null;
  return <Section title={title}><p className="whitespace-pre-wrap leading-relaxed text-slate-700">{value}</p></Section>;
}

export function HowToApply({ documents }) {
  return <Section title="How to apply">
    <ol className="space-y-4">
      {applicationSteps.map((step, index) => <li key={step.title} className="flex gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-green-50 text-sm font-semibold text-brand-green-700">{index + 1}</span>
        <div>
          <p className="font-medium text-slate-900">{step.title}</p>
          <p className="text-sm text-slate-600">{step.text}</p>
          {step.title.startsWith("Attach") && documents?.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">
            {documents.map((doc) => <li key={doc.code} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">{doc.description}</li>)}
          </ul>}
        </div>
      </li>)}
    </ol>
  </Section>;
}

export function AboutOrganization() {
  return <section className="surface p-6 space-y-3">
    <p className="text-xs font-semibold uppercase tracking-wide text-brand-green-700">About the organisation</p>
    <h2 className="text-lg font-semibold text-slate-900">{organization.name}</h2>
    {organization.about.map((paragraph) => <p key={paragraph} className="text-sm leading-relaxed text-slate-600">{paragraph}</p>)}
    {organization.website && <a href={organization.website} target="_blank" rel="noreferrer"
      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-green-700 hover:underline">
      Visit {organization.shortName} website <IconExternalLink size={16} aria-hidden="true" />
    </a>}
  </section>;
}

export function Notices() {
  if (!organization.notices.length) return null;
  return <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
    <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-900"><IconInfoCircle size={18} aria-hidden="true" /> Good to know</p>
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-amber-900">
      {organization.notices.map((notice) => <li key={notice}>{notice}</li>)}
    </ul>
  </section>;
}
