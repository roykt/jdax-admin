import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../api/axiosBaseQuery";

export const EXAM_TYPES = ["upsc", "tnpsc"] as const;
export const EXAM_STAGES = ["prelims", "mains"] as const;
export const PRELIMS_PAPERS = ["gs", "csat"] as const;
export type ExamType = (typeof EXAM_TYPES)[number];
export type ExamStage = (typeof EXAM_STAGES)[number];
export type PrelimsPaper = (typeof PRELIMS_PAPERS)[number];
export type TnpscPaperGroup = "group-1" | "group-2" | "group-4";
export type ExamPaper = { _id: string; examType: ExamType; group: TnpscPaperGroup | null; stage: ExamStage; paper: PrelimsPaper | null; label: string | null; title: string; year: number; pdfId: string; createdAt?: string };
export type ExamPaperForm = Pick<ExamPaper, "examType" | "group" | "stage" | "paper" | "label" | "title" | "year" | "pdfId">;

export const examPaperApi = createApi({
  reducerPath: "examPaperApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ExamPaper"],
  endpoints: (builder) => ({
    getExamPapers: builder.query<ExamPaper[], void>({
      query: () => ({ url: "/api/exam-papers", method: "GET" }),
      providesTags: (result) => result ? [...result.map(({ _id }) => ({ type: "ExamPaper" as const, id: _id })), { type: "ExamPaper", id: "LIST" }] : [{ type: "ExamPaper", id: "LIST" }],
    }),
    createExamPaper: builder.mutation<ExamPaper, ExamPaperForm>({ query: (data) => ({ url: "/api/exam-papers", method: "POST", data }), invalidatesTags: [{ type: "ExamPaper", id: "LIST" }] }),
    updateExamPaper: builder.mutation<ExamPaper, { id: string; data: ExamPaperForm }>({ query: ({ id, data }) => ({ url: `/api/exam-papers/${id}`, method: "PUT", data }), invalidatesTags: (_r, _e, { id }) => [{ type: "ExamPaper", id }, { type: "ExamPaper", id: "LIST" }] }),
    deleteExamPaper: builder.mutation<ExamPaper, string>({ query: (id) => ({ url: `/api/exam-papers/${id}`, method: "DELETE" }), invalidatesTags: (_r, _e, id) => [{ type: "ExamPaper", id }, { type: "ExamPaper", id: "LIST" }] }),
  }),
});

export const { useGetExamPapersQuery, useCreateExamPaperMutation, useUpdateExamPaperMutation, useDeleteExamPaperMutation } = examPaperApi;
