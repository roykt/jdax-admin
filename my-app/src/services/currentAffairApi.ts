import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../api/axiosBaseQuery";

export const CURRENT_AFFAIR_TYPES = ["weekly", "monthly", "revision"] as const;
export type CurrentAffairType = (typeof CURRENT_AFFAIR_TYPES)[number];
export type CurrentAffair = { _id: string; title: string; type: CurrentAffairType; publishedAt: string; fileUrl: string; fileSize?: string; description?: string; isPublished: boolean };

export const currentAffairApi = createApi({
  reducerPath: "currentAffairApi", baseQuery: axiosBaseQuery(), tagTypes: ["CurrentAffair"],
  endpoints: (builder) => ({
    getCurrentAffairs: builder.query<CurrentAffair[], void>({ query: () => ({ url: "/api/current-affairs", method: "GET" }), providesTags: (data) => data ? [...data.map((item) => ({ type: "CurrentAffair" as const, id: item._id })), { type: "CurrentAffair", id: "LIST" }] : [{ type: "CurrentAffair", id: "LIST" }] }),
    createCurrentAffair: builder.mutation<CurrentAffair, FormData>({ query: (data) => ({ url: "/api/current-affairs", method: "POST", data, headers: { "Content-Type": "multipart/form-data" } }), invalidatesTags: [{ type: "CurrentAffair", id: "LIST" }] }),
    updateCurrentAffair: builder.mutation<CurrentAffair, { id: string; data: FormData }>({ query: ({ id, data }) => ({ url: `/api/current-affairs/${id}`, method: "PUT", data, headers: { "Content-Type": "multipart/form-data" } }), invalidatesTags: (_r, _e, { id }) => [{ type: "CurrentAffair", id }, { type: "CurrentAffair", id: "LIST" }] }),
    deleteCurrentAffair: builder.mutation<CurrentAffair, string>({ query: (id) => ({ url: `/api/current-affairs/${id}`, method: "DELETE" }), invalidatesTags: (_r, _e, id) => [{ type: "CurrentAffair", id }, { type: "CurrentAffair", id: "LIST" }] }),
  }),
});
export const { useGetCurrentAffairsQuery, useCreateCurrentAffairMutation, useUpdateCurrentAffairMutation, useDeleteCurrentAffairMutation } = currentAffairApi;
