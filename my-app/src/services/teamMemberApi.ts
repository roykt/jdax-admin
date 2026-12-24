import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../api/axiosBaseQuery";

export const TEAM_MEMBER_TYPES = ["management", "council", "consultative", "core-committee", "faculty"] as const;
export type TeamMemberType = (typeof TEAM_MEMBER_TYPES)[number];
export type TeamMember = { _id: string; title: string; role?: string; description: string; image: string; type: TeamMemberType; createdAt?: string };

export const teamMemberApi = createApi({
  reducerPath: "teamMemberApi", baseQuery: axiosBaseQuery(), tagTypes: ["TeamMember"],
  endpoints: (builder) => ({
    getTeamMembers: builder.query<TeamMember[], void>({ query: () => ({ url: "/api/team-members", method: "GET" }), providesTags: (data) => data ? [...data.map((item) => ({ type: "TeamMember" as const, id: item._id })), { type: "TeamMember", id: "LIST" }] : [{ type: "TeamMember", id: "LIST" }] }),
    createTeamMember: builder.mutation<TeamMember, FormData>({ query: (data) => ({ url: "/api/team-members", method: "POST", data, headers: { "Content-Type": "multipart/form-data" } }), invalidatesTags: [{ type: "TeamMember", id: "LIST" }] }),
    updateTeamMember: builder.mutation<TeamMember, { id: string; data: FormData }>({ query: ({ id, data }) => ({ url: `/api/team-members/${id}`, method: "PUT", data, headers: { "Content-Type": "multipart/form-data" } }), invalidatesTags: (_r, _e, { id }) => [{ type: "TeamMember", id }, { type: "TeamMember", id: "LIST" }] }),
    deleteTeamMember: builder.mutation<TeamMember, string>({ query: (id) => ({ url: `/api/team-members/${id}`, method: "DELETE" }), invalidatesTags: (_r, _e, id) => [{ type: "TeamMember", id }, { type: "TeamMember", id: "LIST" }] }),
  }),
});
export const { useGetTeamMembersQuery, useCreateTeamMemberMutation, useUpdateTeamMemberMutation, useDeleteTeamMemberMutation } = teamMemberApi;
