
import { Link } from 'react-router-dom';

const questions = [
  {
    question: 'Who can apply for the Ganze NG-CDF bursary?',
    answer:
      'Students seeking bursary support through the Ganze NG-CDF Bursary Programme can submit an application. Applicants provide information about their family, household financial and education circumstances for consideration. Final eligibility is subject to the applicable programme requirements and review process.',
  },
  {
    question: 'Which education categories are supported?',
    answer:
      'The application form currently provides Primary, Junior Secondary, Senior Secondary, TVET / Polytechnic, College and University as education categories.',
  },
  {
    question: 'Which documents must I upload?',
    answer:
      'You must upload five supporting documents: an official chief’s letter, school fee structure, latest academic report card, parent or guardian ID or applicable death certificate, and student ID or birth certificate.',
  },
  {
    question: 'What format should my documents be in?',
    answer:
      'All five supporting documents must be uploaded in PDF format. Each file must be greater than zero bytes and must not exceed 10 MB.',
  },
  {
    question: 'What happens after I submit my application?',
    answer:
      'Your application enters the document verification process. A responsible clerk reviews the supporting documents. Applications that pass verification proceed to the Board for consideration and an award decision.',
  },
  {
    question: 'Does submitting an application guarantee a bursary?',
    answer:
      'No. Submitting an application does not guarantee an award. Applications are subject to document verification, review and the applicable bursary allocation process.',
  },
  {
    question: 'What should I do if I am an orphan?',
    answer:
      'Applicants who indicate orphan status must provide the relevant death certificate evidence. Total orphans must provide evidence for both deceased parents, as requested in the application form.',
  },
  {
    question: 'Where can I get assistance with my application?',
    answer:
      'For assistance or official clarification about the bursary programme, contact the Ganze Constituency office.',
  },
];

export default function FAQs() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

        <div className="text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-[#14532D]">
            Need Help?
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">
            Frequently Asked Questions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600">
            Find answers to common questions about the Ganze NG-CDF
            Bursary Programme and the ElimuPlus application process.
          </p>
        </div>

        <div className="mt-12 space-y-4">
          {questions.map((item, index) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <summary className="cursor-pointer list-none font-semibold text-slate-900">
                <span className="flex items-center justify-between gap-4">
                  <span className="flex items-start gap-3">
                    <span className="text-sm font-extrabold text-amber-600">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {item.question}
                  </span>

                  <span className="shrink-0 text-2xl text-[#14532D] transition-transform group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>

              <p className="mt-5 border-t border-slate-100 pt-4 text-sm leading-7 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-[#14532D] p-7 text-center sm:p-10">
          <h2 className="text-2xl font-bold text-white">
            Still have questions?
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Contact the Ganze Constituency office for further
            assistance with the bursary programme.
          </p>

          <Link
            to="/contact"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-7 py-3 font-bold text-[#14532D] transition hover:bg-emerald-50"
          >
            Contact Us
          </Link>
        </div>

      </div>
    </main>
  );
}
