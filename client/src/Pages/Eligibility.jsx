
import { Link } from 'react-router-dom';

const eligibilityInformation = [
  {
    number: '01',
    title: 'Family Circumstances',
    description:
      'Applicants provide information about their family status, including total orphan, partial orphan or single-parent circumstances, and households where both parents are alive.',
  },
  {
    number: '02',
    title: 'Household Financial Circumstances',
    description:
      'Applicants provide their household income bracket to help assess their financial circumstances.',
  },
  {
    number: '03',
    title: 'Additional Family Needs',
    description:
      'The application considers disability in the parent or guardian, chronic illness in the family and the number of siblings attending school.',
  },
  {
    number: '04',
    title: 'Education Information',
    description:
      'Applicants provide their school name, education category, admission number and outstanding school fees.',
  },
];

export default function Eligibility() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            Before Applying
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            Eligibility Requirements
          </h1>

          <p className="mt-5 text-base leading-8 text-slate-600">
            The Ganze NG-CDF Bursary application collects information
            about applicants' family, financial and education
            circumstances for consideration during the review process.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {eligibilityInformation.map((item) => (
            <article
              key={item.number}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 font-extrabold text-[#14532D]">
                {item.number}
              </span>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                {item.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-amber-900">
            Important Information
          </h2>

          <p className="mt-3 text-sm leading-7 text-amber-800">
            Providing the information above does not automatically
            guarantee eligibility or bursary allocation. Applications
            are subject to applicable programme requirements,
            supporting document verification and the review process.
            Contact the Ganze Constituency office for official
            eligibility clarification.
          </p>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/register"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#14532D] px-7 py-3 font-bold text-white transition hover:bg-[#166534]"
          >
            Apply for a Bursary
          </Link>
        </div>

      </div>
    </main>
  );
}
