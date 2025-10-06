import { configureStore } from "@reduxjs/toolkit";
import membersReducer from "./slices/member-slice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      members: membersReducer,
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
