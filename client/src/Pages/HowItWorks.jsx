
import { Link } from 'react-router-dom';

const steps = [
  {
    number: '01',
    title: 'Apply Online',
    description:
      'Create an ElimuPlus account and provide your personal, family and education information.',
  },
  {
    number: '02',
    title: 'Document Verification',
    description:
      'The responsible clerk reviews your supporting documents to confirm that they are complete and valid.',
  },
  {
    number: '03',
    title: 'Board Review',
    description:
      'Applications that pass document verification proceed to the Board for consideration and an award decision.',
  },
];

export default function HowItWorks() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            The Programme
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            How It Works
          </h1>

          <p className="mt-5 text-base leading-8 text-slate-600">
            ElimuPlus provides a structured process for submitting,
            verifying and reviewing bursary applications under the
            Ganze NG-CDF Bursary Programme.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {steps.map((step) => (
            <article
              key={step.number}
              className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:p-8"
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

        <div className="mt-12 rounded-2xl bg-[#14532D] p-7 text-center sm:p-10">
          <h2 className="text-2xl font-bold text-white">
            Ready to get started?
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Create an account to access the bursary application.
          </p>

          <Link
            to="/register"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-7 py-3 font-bold text-[#14532D] transition hover:bg-emerald-50"
          >
            Create an Account
          </Link>
        </div>

      </div>
    </main>
  );
}
