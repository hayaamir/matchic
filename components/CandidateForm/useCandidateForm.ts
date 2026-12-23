"use client";

import { useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { candidateFormSchema, questionnaireFormSchema } from "@/lib/schema";
import type { CandidateFormValues } from "./types";

export const useCandidateForm = (kind: "matchmaker" | "questionnaire", defaultValues: CandidateFormValues) => {
  const schema = kind === "matchmaker" ? candidateFormSchema : questionnaireFormSchema;
  return useForm<CandidateFormValues>({
    // raw: the server parses the same text again, so the form keeps its own shape.
    resolver: zodResolver(schema as never, undefined, { raw: true }) as unknown as Resolver<CandidateFormValues>,
    defaultValues,
    mode: "onTouched",
  });
};
