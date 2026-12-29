



import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../../apiHandler/axiosInstance";
import Config from "../../../Config/Config";

// ================= LOGIN =================

export const getAllItems = createAsyncThunk(
  "items/getAllItems",
  async ( ) => {
    try {
      // // // debugger
      const res = await axiosInstance.get(
        Config.END_POINT_LIST.GET_ALL_MENU_ITEMS,
      
        { withCredentials: true }
      );
      return res.data.data; 
    } catch (err) {
      return (err.response?.data || { message: err.message });
    }
  }
);
export const getAllCategories = createAsyncThunk(
  "items/getAllCategories",
  async ( ) => {
    try {
      const res = await axiosInstance.get(
        Config.END_POINT_LIST.GET_ALL_CATEGORIES,
      
        { withCredentials: true }
      );
      return res.data.data; 
    } catch (err) {
      return (err.response?.data || { message: err.message });
    }
  }
);





// ================= INITIAL STATE =================
const initialState = {
    items: [],
    variants: [],
    variantGroups: [],
    loading: false,
    error: null,
    categories: [],


};

// ================= SLICE =================

const itemSlice = createSlice({
  name: "item",
  initialState,
  reducers: {
    clearAuth(state) {
        state.items = [];
        state.loading = false;
        state.error = null;
    

    },
  },
  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(getAllItems.pending, (s) => {
        s.loading = true;
        s.error = null;
        s.items = [];
        s.variantGroups = [];
        s.variants=[]
      })

      .addCase(getAllItems.fulfilled, (s, action) => {
        s.loading = false;
        s.items = action.payload.items || [];
        s.variantGroups = action.payload.variantGroups || [];
        s.variants = action.payload.variants || [];

      })

      .addCase(getAllItems.rejected, (s, action) => {
        s.loading = false;
        s.error = action.payload?.message || "Fetching items failed";
      })
      .addCase(getAllCategories.pending, (s) => {
        s.loading = true;
        s.error = null;
        s.categories = [];
      })

      .addCase(getAllCategories.fulfilled, (s, action) => {
        s.loading = false;
        s.categories = action.payload || [];  
      })

      .addCase(getAllCategories.rejected, (s, action) => {
        s.loading = false;
        s.error = action.payload?.message || "Fetching categories failed";
      });

      

  },
});

export const { clearAuth } = itemSlice.actions;
export default itemSlice.reducer;
