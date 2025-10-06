import { RootState } from "@/store/store";
import { UserBaseSchemaInfer } from "@/validations/user";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { fetchMembersThunk } from "../thunks/member-thunks";

export interface MemberSlice {
  value: UserBaseSchemaInfer[];
  page: number;
  take: number;
  hasMore: boolean;
  isLoading: boolean;
}

const initialState: MemberSlice = {
  value: [],
  page: 1,
  take: 10,
  hasMore: true,
  isLoading: false,
};

export const memberSlice = createSlice({
  name: "members",
  initialState,
  reducers: {
    initializeMembers: (state, action) => {
      state.value = action.payload;
    },
    addMembers: (state, action: PayloadAction<UserBaseSchemaInfer[]>) => {
      const noDuplicateMembers = action.payload.filter(
        (item) => item && !state.value.some((member) => member.id === item.id),
      );
      state.value = [...state.value, ...noDuplicateMembers];
    },
    changePage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    changeIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    changeHasMore: (state, action: PayloadAction<boolean>) => {
      state.hasMore = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchMembersThunk.fulfilled, (state, action) => {
      state.value = action.payload;
    });
  },
});

export const {
  initializeMembers,
  addMembers,
  changePage,
  changeIsLoading,
  changeHasMore,
} = memberSlice.actions;

export const selectMembers = (state: RootState) => state.members.value;
export const selectMembersPage = (state: RootState) => state.members.page;
export const selectMembersTake = (state: RootState) => state.members.take;
export const selectMembersHasMore = (state: RootState) => state.members.hasMore;
export const selectMembersIsLoading = (state: RootState) =>
  state.members.isLoading;

export default memberSlice.reducer;
