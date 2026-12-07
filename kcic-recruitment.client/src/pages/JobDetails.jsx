import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { MoonLoader } from "react-spinners";
import {
  IconArrowLeft, IconBrandLinkedin, IconBrandWhatsapp, IconBriefcase, IconBuilding, IconCalendarEvent,
  IconClock, IconLink, IconMail, IconUsers,
} from "@tabler/icons-react";
import useApplyForJob from "../hooks/useApplyForJob";
import { AboutOrganization, ListSection, Notices, TextSection } from "../components/JobAdvertContent";
import { closingLabel, daysLeft, displayDate, fixText, jobOverview, openToLabel } from "../lib/jobAdvert";
import { organization } from "../content/organization";
import { apiFetch, readJson } from "../lib/http";

// eslint-disable-next-line no-unused-vars
const Chip = ({ icon: Icon, children }) => children ? (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm text-white ring-1 ring-white/25">
    <Icon size={16} aria-hidden="true" /> {children}
  </span>
) : null;

const notListed = (what) => `The ${what} for this role have not been listed yet. Contact KCIC HR for details.`;

const JobDetails = () => {
  const { jobId } = useParams();
  const [searchParams] = useSearchParams();
  const requisitionNo = searchParams.get("requisitionNo") || "";
  const navigate = useNavigate();
  const { apply, applyingFor } = useApplyForJob();
  const [jobDetails, setJobDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        setLoading(true);
        const response = await apiFetch(`/api/job/jobrequirements?jobId=${encodeURIComponent(jobId)}&requisitionNo=${encodeURIComponent(requisitionNo)}`,
          { signal: controller.signal });
        const result = await readJson(response);
        if (result.success === false) throw new Error(result.message);
        setJobDetails(result.data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    if (jobId) load();
    return () => controller.abort();
  }, [jobId, requisitionNo]);

  const job = jobDetails?.jobInfo;
  const title = fixText(job?.jobTitle).trim() || "Job vacancy";
  const days = daysLeft(job?.endDate);
  const closed = days != null && days < 0;
  const submitting = Boolean(applyingFor);

  useEffect(() => {
    if (job) document.title = `${title} - ${organization.name}`;
  }, [job, title]);

  const shareUrl = window.location.href;
  const copyLink = () => navigator.clipboard.writeText(shareUrl)
    .then(() => toast.success("Job link copied to clipboard!"))
    .catch(() => toast.error("Failed to copy link"));
  const shareText = encodeURIComponent(`${title} at ${organization.name}`);
  const shareLinks = [
    { label: "WhatsApp", icon: IconBrandWhatsapp, href: `https://wa.me/?text=${shareText}%20${encodeURIComponent(shareUrl)}` },
    { label: "LinkedIn", icon: IconBrandLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
    { label: "Email", icon: IconMail, href: `mailto:?subject=${shareText}&body=${encodeURIComponent(shareUrl)}` },
  ];

  const handleApply = () => apply({ jobId, documentNo: job?.documentNo });

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><MoonLoader color="#547828" /></div>;
  }

  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <div role="alert" className="mb-4 max-w-xl rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">{error}</div>
        <button onClick={() => navigate("/")} className="flex items-center gap-1 font-semibold text-brand-green-700 hover:underline">
          <IconArrowLeft size={16} /> Back to Jobs
        </button>
      </div>
    );
  }

  if (!job) return null;

  const department = (job.dimensions || [])[0]?.value;
  const vacancies = Number(job.vacancy) || 0;
  const applyButton = (extra = "") => (
    <button onClick={handleApply} disabled={submitting || closed}
      className={`btn-primary flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${extra}`}>
      {submitting && <MoonLoader size={16} color="#ffffff" />}
      {closed ? "Applications closed" : submitting ? "Opening application…" : "Apply now"}
    </button>
  );

  return (
    <div className="pb-24 lg:pb-10">
      {/* Hero */}
      <div className="bg-hero text-white">
        <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4 lg:px-6 md:py-10">
          <button onClick={() => navigate("/")} className="mb-6 -ml-2 flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-white/85 hover:bg-white/10">
            <IconArrowLeft size={18} /> All vacancies
          </button>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-green-200">{organization.name}</p>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-white md:text-4xl">{title}</h1>
          <div className="mt-5 flex flex-wrap gap-2">
            <Chip icon={IconBuilding}>{fixText(department)}</Chip>
            <Chip icon={IconBriefcase}>{job.contractType}</Chip>
            <Chip icon={IconUsers}>{vacancies ? `${vacancies} ${vacancies === 1 ? "vacancy" : "vacancies"}` : ""}</Chip>
            <Chip icon={IconCalendarEvent}>{job.endDate ? `Closes ${displayDate(job.endDate)}` : ""}</Chip>
            <Chip icon={IconClock}>{closingLabel(days)}</Chip>
          </div>
          {openToLabel(job.openTo) && <p className="mt-4 text-sm text-white/80">Open to {openToLabel(job.openTo).toLowerCase()}.</p>}
        </div>
      </div>

      <div className="mx-auto grid max-w-screen-2xl gap-6 px-3 py-6 sm:px-4 lg:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Main column */}
        <div className="space-y-8">
          <div className="surface space-y-8 p-6 md:p-8">
            <TextSection title="About the role" text={job.purpose} />
            <ListSection title="Key responsibilities" rows={jobDetails.responsibilities} emptyText={notListed("responsibilities")} />
            <ListSection title="Requirements" rows={jobDetails.requirements} emptyText={notListed("requirements")} />
            <ListSection title="Key competencies" rows={jobDetails.competencies} emptyText={notListed("competencies")} />
            <TextSection title="Additional information" text={job.additionalInformation} />
          </div>
          <div className="lg:hidden"><AboutOrganization /></div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="surface space-y-4 p-6">
            {applyButton("w-full")}
            <p className={`text-center text-sm ${closed ? "text-red-700" : "text-slate-600"}`}>
              {closed ? "This vacancy is no longer accepting applications."
                : job.endDate ? <>Apply by <strong>{displayDate(job.endDate)}</strong>{days != null && ` · ${closingLabel(days)}`}</> : "Open until filled."}
            </p>
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Share this job</p>
              <div className="flex gap-2">
                {/* eslint-disable-next-line no-unused-vars */}
                {shareLinks.map(({ label, icon: Icon, href }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" title={`Share on ${label}`} aria-label={`Share on ${label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-brand-green-300 hover:text-brand-green-700">
                    <Icon size={20} />
                  </a>
                ))}
                <button onClick={copyLink} title="Copy link" aria-label="Copy link"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-brand-green-300 hover:text-brand-green-700">
                  <IconLink size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="surface p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Job overview</h2>
            <dl className="space-y-3">
              {jobOverview(job).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 text-sm">
                  <dt className="shrink-0 text-slate-500">{label}</dt>
                  <dd className="text-right font-medium text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hidden lg:block"><AboutOrganization /></div>
          <Notices />
        </aside>
      </div>

      {/* Mobile apply bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3">
          <p className="text-sm text-slate-600">{closed ? "Closed" : job.endDate ? `Closes ${displayDate(job.endDate)}` : ""}</p>
          {applyButton()}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
