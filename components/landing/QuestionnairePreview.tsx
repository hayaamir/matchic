import { LetterIntro } from "@/components/CandidateForm/LetterIntro";

// What the candidate sees. It is the opening screen of the real questionnaire.
export const QuestionnairePreview = () => {
  return (
    <div aria-hidden="true" inert className="mx-auto w-full max-w-[21rem] rounded-[2.6rem] border-[7px] border-white bg-white shadow-[0_40px_90px_-40px_rgb(70_40_60/0.45)]">
      <div className="rounded-[2.1rem] bg-paper px-6 pt-12 pb-9">
        <LetterIntro matchmaker="רבקה לוי" steps={8} headingClassName="text-4xl" />
      </div>
    </div>
  );
};
