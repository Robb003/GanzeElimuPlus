
import { Link } from 'react-router-dom';

const documents = [
  {
    number: '01',
    title: "Chief's Letter",
    description:
      'An official letter from your area chief to support your bursary application.',
  },
  {
    number: '02',
    title: 'School Fee Structure',
    description:
      'The current school or institution fee structure showing the applicable fees.',
  },
  {
    number: '03',
    title: 'Academic Report Card',
    description:
      'Your latest academic report card.',
  },
  {
    number: '04',
    title: 'Parent / Guardian ID or Death Certificate',
    description:
      'Upload your parent or guardian identification document. Applicants indicating orphan status must provide the relevant death certificate evidence. Total orphans must provide evidence for both deceased parents.',
  },
  {
    number: '05',
    title: 'Student ID or Birth Certificate',
    description:
      'Your student identification document or birth certificate.',
  },
];

export default function RequiredDocuments() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            Prepare Your Documents
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            Required Documents
          </h1>

          <p className="mt-5 text-base leading-8 text-slate-600">
            Prepare all five supporting documents before submitting
            your application for the Ganze NG-CDF Bursary Programme.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {documents.map((document) => (
            <article
              key={document.number}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <span className="text-sm font-extrabold text-amber-600">
                DOCUMENT {document.number}
              </span>

              <h2 className="mt-4 text-xl font-bold text-[#14532D]">
                {document.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {document.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-amber-900">
            Important Document Instructions
          </h2>

          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-amber-800">
            <li>All five supporting documents are required.</li>
            <li>PDF format only is accepted.</li>
            <li>Each file must be greater than zero bytes.</li>
            <li>Each file must not exceed 10 MB.</li>
            <li>
              Ensure that every document is clear, genuine and
              belongs to the applicant.
            </li>
          </ul>
        </div>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/application-process"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#14532D] px-7 py-3 font-bold text-[#14532D] transition hover:bg-emerald-50"
          >
            View Application Process
          </Link>

          <Link
            to="/register"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#14532D] px-7 py-3 font-bold text-white transition hover:bg-[#166534]"
          >
            Create an Account
          </Link>
        </div>

      </div>
    </main>
  );
}
