import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../../apiHandler/axiosInstance";
import Config from "../../../Config/Config";

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Coupon request failed";

export const fetchCoupons = createAsyncThunk(
  "coupons/fetchCoupons",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.GET_COUPONS, {
        params: { limit: 100 },
        withCredentials: true,
      });
      if (!response.data.success || !Array.isArray(response.data.data)) {
        return rejectWithValue(response.data.message || "Unable to load coupons");
      }
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAvailableCoupons = createAsyncThunk(
  "coupons/fetchAvailable",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.CUSTOMER_COUPONS);
      if (!response.data.success || !Array.isArray(response.data.data)) {
        return rejectWithValue(response.data.message || "Unable to load available coupons");
      }
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const validateCoupon = createAsyncThunk(
  "coupons/validate",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        Config.END_POINT_LIST.VALIDATE_CUSTOMER_COUPON,
        payload
      );
      if (!response.data.success || !response.data.data) {
        return rejectWithValue(response.data.message || "Coupon could not be applied");
      }
      return { ...response.data.data, validatedSubtotal: Number(payload.subTotal) };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const createCoupon = createAsyncThunk(
  "coupons/create",
  async (coupon, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(Config.END_POINT_LIST.CREATE_COUPON, coupon, {
        withCredentials: true,
      });
      if (!response.data.success || !response.data.data) {
        return rejectWithValue(response.data.message || "Coupon could not be created");
      }
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateCoupon = createAsyncThunk(
  "coupons/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(
        `${Config.END_POINT_LIST.UPDATE_COUPON}${id}`,
        data,
        { withCredentials: true }
      );
      if (!response.data.success || !response.data.data) {
        return rejectWithValue(response.data.message || "Coupon could not be updated");
      }
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteCoupon = createAsyncThunk(
  "coupons/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(
        `${Config.END_POINT_LIST.DELETE_COUPON}${id}`,
        { withCredentials: true }
      );
      if (!response.data.success) {
        return rejectWithValue(response.data.message || "Coupon could not be deleted");
      }
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const toggleCouponStatus = createAsyncThunk(
  "coupons/toggleStatus",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `${Config.END_POINT_LIST.TOGGLE_COUPON_STATUS}${id}`,
        {},
        { withCredentials: true }
      );
      if (!response.data.success || !response.data.data) {
        return rejectWithValue(response.data.message || "Coupon status could not be updated");
      }
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const couponSlice = createSlice({
  name: "coupons",
  initialState: {
    coupons: [],
    availableCoupons: [],
    appliedCoupon: null,
    pendingCouponCode: "",
    loading: false,
    availableStatus: "idle",
    error: null,
  },
  reducers: {
    clearAppliedCoupon(state) {
      state.appliedCoupon = null;
    },
    setPendingCouponCode(state, action) {
      state.pendingCouponCode = String(action.payload || "").trim().toUpperCase();
    },
    clearPendingCouponCode(state) {
      state.pendingCouponCode = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCoupons.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.loading = false;
        state.coupons = action.payload;
      })
      .addCase(fetchCoupons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchAvailableCoupons.pending, (state) => {
        state.availableStatus = "loading";
        state.availableCoupons = [];
      })
      .addCase(fetchAvailableCoupons.fulfilled, (state, action) => {
        state.availableStatus = "succeeded";
        state.availableCoupons = action.payload;
      })
      .addCase(fetchAvailableCoupons.rejected, (state, action) => {
        state.availableStatus = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(validateCoupon.fulfilled, (state, action) => {
        state.appliedCoupon = action.payload;
        state.error = null;
      })
      .addCase(validateCoupon.rejected, (state, action) => {
        state.appliedCoupon = null;
        state.error = action.payload || action.error.message;
      })
      .addCase(createCoupon.fulfilled, (state, action) => {
        state.coupons.unshift(action.payload);
      })
      .addCase(updateCoupon.fulfilled, (state, action) => {
        state.coupons = state.coupons.map((coupon) =>
          coupon._id === action.payload._id ? action.payload : coupon
        );
      })
      .addCase(deleteCoupon.fulfilled, (state, action) => {
        state.coupons = state.coupons.filter((coupon) => coupon._id !== action.payload.id);
      })
      .addCase(toggleCouponStatus.fulfilled, (state, action) => {
        state.coupons = state.coupons.map((coupon) =>
          coupon._id === action.payload._id ? action.payload : coupon
        );
      });
  },
});

export const {
  clearAppliedCoupon,
  setPendingCouponCode,
  clearPendingCouponCode,
} = couponSlice.actions;
export default couponSlice.reducer;
