
export default function Contact() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-3xl text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            We're Here to Help
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            Contact Us
          </h1>

          <p className="mt-5 text-base leading-8 text-slate-600">
            For enquiries and assistance concerning the Ganze
            NG-CDF Bursary Programme, please contact the
            constituency office.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 text-[#14532D]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12Z"
              />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
          </div>

          <h2 className="mt-6 text-2xl font-bold text-[#14532D]">
            Ganze Constituency Office
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
            <p>
              <span className="font-semibold text-slate-800">
                Constituency:
              </span>
              {' '}Ganze
            </p>

            <p>
              <span className="font-semibold text-slate-800">
                County:
              </span>
              {' '}Kilifi County
            </p>

            <p>
              <span className="font-semibold text-slate-800">
                Country:
              </span>
              {' '}Kenya
            </p>
          </div>

          <div className="mt-7 border-t border-slate-200 pt-6">
            <h3 className="font-bold text-slate-900">
              Bursary Enquiries
            </h3>

            <p className="mt-2 text-sm leading-7 text-slate-600">
              For official information about eligibility,
              application requirements and bursary assistance,
              please contact the Ganze Constituency office.
            </p>

            <p className="mt-3 text-xs leading-6 text-slate-500">
              Telephone and email contact details are not currently
              published on this platform.
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}
