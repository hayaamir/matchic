import { LetterIntro } from "@/components/CandidateForm/LetterIntro";

// What the candidate sees. It is the opening screen of the real questionnaire.
export const QuestionnairePreview = () => {
  return (
    <div aria-hidden="true" inert className="mx-auto w-full max-w-[22rem] rounded-[2.8rem] bg-ink p-2.5">
      <div className="rounded-[2.2rem] bg-apricot px-6 pt-9 pb-8">
        <LetterIntro matchmaker="רבקה לוי" steps={8} headingClassName="text-[2.6rem]" />
      </div>
    </div>
  );
};
