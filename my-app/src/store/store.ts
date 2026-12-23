import { configureStore } from "@reduxjs/toolkit";
import { liveFeedApi } from "../services/liveFeedApi";
import { contentScheduleApi } from "../services/contentScheduleApi";
import { dashboardVisitorApi } from "../services/dashboardVisitorApi";
import { examPaperApi } from "../services/examPaperApi";
import { teamMemberApi } from "../services/teamMemberApi";
import { currentAffairApi } from "../services/currentAffairApi";

export const store = configureStore({
  reducer: {
    [liveFeedApi.reducerPath]: liveFeedApi.reducer,
    [contentScheduleApi.reducerPath]: contentScheduleApi.reducer,
    [dashboardVisitorApi.reducerPath]: dashboardVisitorApi.reducer,
    [examPaperApi.reducerPath]: examPaperApi.reducer,
    [teamMemberApi.reducerPath]: teamMemberApi.reducer,
    [currentAffairApi.reducerPath]: currentAffairApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(liveFeedApi.middleware, contentScheduleApi.middleware, dashboardVisitorApi.middleware, examPaperApi.middleware, teamMemberApi.middleware, currentAffairApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
