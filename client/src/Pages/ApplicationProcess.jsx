
import { Link } from 'react-router-dom';

const applicationSteps = [
  {
    number: '01',
    title: 'Create an Account',
    description:
      'Register on ElimuPlus using your personal details to create an applicant account.',
  },
  {
    number: '02',
    title: 'Complete Your Application',
    description:
      'Provide your family circumstances, household income information, school details, admission number and outstanding fees.',
  },
  {
    number: '03',
    title: 'Upload Supporting Documents',
    description:
      'Upload all five required supporting documents in PDF format. Each document must not exceed 10 MB.',
  },
  {
    number: '04',
    title: 'Document Verification',
    description:
      'A responsible clerk reviews your application documents. Incomplete or invalid documents may affect the review process.',
  },
  {
    number: '05',
    title: 'Board Review and Decision',
    description:
      'Applications that pass document verification proceed to the Board for consideration and an award decision.',
  },
];

export default function ApplicationProcess() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            Getting Started
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            Application Process
          </h1>

          <p className="mt-5 text-base leading-8 text-slate-600">
            Follow these steps to prepare and submit your application
            for consideration under the Ganze NG-CDF Bursary Programme.
          </p>
        </div>

        <div className="mt-14 space-y-5">
          {applicationSteps.map((step) => (
            <article
              key={step.number}
              className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:p-7"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#14532D] text-lg font-extrabold text-white">
                {step.number}
              </span>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {step.title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-amber-900">
            Before You Submit
          </h2>

          <p className="mt-2 text-sm leading-7 text-amber-800">
            Ensure that your information is accurate and that all
            five required supporting documents have been uploaded.
            Submitting an application does not guarantee a bursary award.
          </p>

          <Link
            to="/required-documents"
            className="mt-4 inline-flex font-semibold text-amber-900 underline underline-offset-4 hover:text-amber-700"
          >
            View Required Documents
          </Link>
        </div>

        <div className="mt-10 text-center">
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
