import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../../apiHandler/axiosInstance";
import Config from "../../../Config/Config";

const getLocationKey = (coordinates) => (
  coordinates
    ? `${Number(coordinates.latitude).toFixed(6)},${Number(coordinates.longitude).toFixed(6)}`
    : null
);

const initialState = {
  location: {
    coordinates: null,
    address: "",
    status: "loading",
    error: ""
  },
  nearbyRestaurants: {
    data: [],
    status: "idle",
    locationKey: null,
    error: ""
  },
  nearbyMenuItems: {
    data: [],
    status: "idle",
    locationKey: null,
    error: ""
  },
  banners: {
    data: [],
    status: "idle",
    error: ""
  },
  mainCategories: {
    data: [],
    status: "idle",
    locationKey: null,
    error: ""
  }
};

export const fetchNearbyRestaurants = createAsyncThunk(
  "customerOrder/fetchNearbyRestaurants",
  async (coordinates, { rejectWithValue, signal }) => {
    try {
      const response = await axiosInstance.get(
        Config.END_POINT_LIST.NEARBY_RESTAURANTS,
        { params: coordinates, withCredentials: true, signal }
      );

      if (!response.data.success || !Array.isArray(response.data.data)) {
        return rejectWithValue(response.data.message || "Unable to load nearby restaurants");
      }

      return { data: response.data.data, locationKey: getLocationKey(coordinates) };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Unable to load nearby restaurants");
    }
  },
  {
    condition: (coordinates, { getState }) => {
      const request = getState().customerOrder.nearbyRestaurants;
      return request.status !== "loading"
        && !(request.status === "succeeded" && request.locationKey === getLocationKey(coordinates));
    }
  }
);

export const fetchNearbyMenuItems = createAsyncThunk(
  "customerOrder/fetchNearbyMenuItems",
  async (coordinates, { rejectWithValue, signal }) => {
    try {
      const response = await axiosInstance.get(
        Config.END_POINT_LIST.NEARBY_MENU_ITEMS,
        { params: coordinates, withCredentials: true, signal }
      );

      if (!response.data.success || !Array.isArray(response.data.data)) {
        return rejectWithValue(response.data.message || "Unable to load nearby food items");
      }

      return { data: response.data.data, locationKey: getLocationKey(coordinates) };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Unable to load nearby food items");
    }
  },
  {
    condition: (coordinates, { getState }) => {
      const request = getState().customerOrder.nearbyMenuItems;
      return request.status !== "loading"
        && !(request.status === "succeeded" && request.locationKey === getLocationKey(coordinates));
    }
  }
);

export const fetchCustomerBanners = createAsyncThunk(
  "customerOrder/fetchCustomerBanners",
  async (_, { rejectWithValue, signal }) => {
    try {
      const response = await axiosInstance.get(
        Config.END_POINT_LIST.GET_ALL_MAIN_BANNERS || "/api/v1/get-all-main-banners",
        { withCredentials: true, signal }
      );

      if (!response.data.success || !Array.isArray(response.data.banners)) {
        return rejectWithValue(response.data.message || "Unable to load banners");
      }

      return response.data.banners.filter((banner) => banner.isActive !== false);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Unable to load banners");
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().customerOrder.banners.status;
      return status !== "loading" && status !== "succeeded";
    }
  }
);

// export const fetchMainCategories = createAsyncThunk(
//   "customerOrder/fetchMainCategories",
//   async (_, { rejectWithValue, signal }) => {
//     try {
//       const response = await axiosInstance.get(
//         Config.END_POINT_LIST.GET_ALL_MAIN_CATEGORIES,
//         { withCredentials: true, signal }
//       );

//       if (!response.data.success || !Array.isArray(response.data.data)) {
//         return rejectWithValue(response.data.message || "Unable to load food categories");
//       }

//       return response.data.data;
//     } catch (error) {
//       return rejectWithValue(error.response?.data?.message || error.message || "Unable to load food categories");
//     }
//   },
//   {
//     condition: (_, { getState }) => {
//       const status = getState().customerOrder.mainCategories.status;
//       return status !== "loading" && status !== "succeeded";
//     }
//   }
// );




export const fetchMainCategories = createAsyncThunk(
    "customerOrder/fetchMainCategories",
    async (coordinates, { rejectWithValue, signal }) => {
        try {
            const { latitude, longitude } = coordinates || {};

            if (
                latitude == null ||
                longitude == null ||
                !Number.isFinite(Number(latitude)) ||
                !Number.isFinite(Number(longitude))
            ) {
                return rejectWithValue(
                    "Valid latitude and longitude are required"
                );
            }

            const response = await axiosInstance.get(
                Config.END_POINT_LIST.NEARBY_RESTAURANTS_CATEGORY,
                {
                    params: {
                        latitude: Number(latitude),
                        longitude: Number(longitude),
                    },
                    withCredentials: true,
                    signal,
                }
            );

            if (
                !response.data.success ||
                !Array.isArray(response.data.data)
            ) {
                return rejectWithValue(
                    response.data.message ||
                    "Unable to load nearby categories"
                );
            }

            return {
                data: response.data.data,
                locationKey: getLocationKey(coordinates),
            };

        } catch (error) {
            if (error.name === "AbortError") {
                return rejectWithValue("Request cancelled");
            }

            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Unable to load food categories"
            );
        }
    },
    {
        condition: (coordinates, { getState }) => {
            const request = getState().customerOrder.mainCategories;
            return request.status !== "loading"
                && !(request.status === "succeeded" && request.locationKey === getLocationKey(coordinates));
        }
    }
);



const customerOrderSlice = createSlice({
  name: "customerOrder",
  initialState,
  reducers: {
    setCustomerCoordinates(state, action) {
      const coordinates = action.payload;
      const previousKey = getLocationKey(state.location.coordinates);
      const nextKey = getLocationKey(coordinates);

      state.location.coordinates = coordinates;
      if (previousKey !== nextKey) {
        state.location.address = "";
        state.nearbyRestaurants = { ...initialState.nearbyRestaurants };
        state.nearbyMenuItems = { ...initialState.nearbyMenuItems };
        state.mainCategories = { ...initialState.mainCategories };
      }
    },
    setCustomerLocationStatus(state, action) {
      state.location.status = action.payload;
    },
    setCustomerLocationAddress(state, action) {
      state.location.address = action.payload;
    },
    setCustomerLocationError(state, action) {
      state.location.error = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyRestaurants.pending, (state, action) => {
        state.nearbyRestaurants.status = "loading";
        state.nearbyRestaurants.error = "";
        state.nearbyRestaurants.locationKey = getLocationKey(action.meta.arg);
      })
      .addCase(fetchNearbyRestaurants.fulfilled, (state, action) => {
        if (action.payload.locationKey !== getLocationKey(state.location.coordinates)) return;
        state.nearbyRestaurants.data = action.payload.data;
        state.nearbyRestaurants.locationKey = action.payload.locationKey;
        state.nearbyRestaurants.status = "succeeded";
      })
      .addCase(fetchNearbyRestaurants.rejected, (state, action) => {
        if (action.meta.condition || getLocationKey(action.meta.arg) !== getLocationKey(state.location.coordinates)) return;
        state.nearbyRestaurants.status = "failed";
        state.nearbyRestaurants.error = action.payload || action.error.message;
      })
      .addCase(fetchNearbyMenuItems.pending, (state, action) => {
        state.nearbyMenuItems.status = "loading";
        state.nearbyMenuItems.error = "";
        state.nearbyMenuItems.locationKey = getLocationKey(action.meta.arg);
      })
      .addCase(fetchNearbyMenuItems.fulfilled, (state, action) => {
        if (action.payload.locationKey !== getLocationKey(state.location.coordinates)) return;
        state.nearbyMenuItems.data = action.payload.data;
        state.nearbyMenuItems.locationKey = action.payload.locationKey;
        state.nearbyMenuItems.status = "succeeded";
      })
      .addCase(fetchNearbyMenuItems.rejected, (state, action) => {
        if (action.meta.condition || getLocationKey(action.meta.arg) !== getLocationKey(state.location.coordinates)) return;
        state.nearbyMenuItems.status = "failed";
        state.nearbyMenuItems.error = action.payload || action.error.message;
      })
      .addCase(fetchCustomerBanners.pending, (state) => {
        state.banners.status = "loading";
        state.banners.error = "";
      })
      .addCase(fetchCustomerBanners.fulfilled, (state, action) => {
        state.banners.data = action.payload;
        state.banners.status = "succeeded";
      })
      .addCase(fetchCustomerBanners.rejected, (state, action) => {
        if (action.meta.condition) return;
        state.banners.status = "failed";
        state.banners.error = action.payload || action.error.message;
      })
      .addCase(fetchMainCategories.pending, (state, action) => {
        state.mainCategories.status = "loading";
        state.mainCategories.error = "";
        state.mainCategories.locationKey = getLocationKey(action.meta.arg);
      })
      .addCase(fetchMainCategories.fulfilled, (state, action) => {
        if (action.payload.locationKey !== getLocationKey(state.location.coordinates)) return;
        state.mainCategories.data = action.payload.data;
        state.mainCategories.locationKey = action.payload.locationKey;
        state.mainCategories.status = "succeeded";
      })
      .addCase(fetchMainCategories.rejected, (state, action) => {
        if (action.meta.condition || getLocationKey(action.meta.arg) !== getLocationKey(state.location.coordinates)) return;
        state.mainCategories.status = "failed";
        state.mainCategories.error = action.payload || action.error.message;
      });
  }
});

export const {
  setCustomerCoordinates,
  setCustomerLocationStatus,
  setCustomerLocationAddress,
  setCustomerLocationError
} = customerOrderSlice.actions;

export default customerOrderSlice.reducer;
