import { createAsyncThunk } from "@reduxjs/toolkit";

export const fetchMembersThunk = createAsyncThunk(
  "members/fetchMembers",
  async () => {
    const response = await fetch("/api/users");

    const { rows } = await response.json();

    return rows;
  },
);
