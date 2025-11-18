import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axiosConfig';

const initialState = {
    sales: [],
    revenueStats: null,
    loading: false,
    error: null,
    success: false
};

// Record a sale
export const recordSale = createAsyncThunk(
    'sales/recordSale',
    async (saleData, { rejectWithValue }) => {
        try {
            const { data } = await axios.post('/api/sales/record', saleData);
            return data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to record sale'
            );
        }
    }
);

// Get all sales
export const getSales = createAsyncThunk(
    'sales/getSales',
    async (params = {}, { rejectWithValue }) => {
        try {
            const queryString = new URLSearchParams(params).toString();
            const { data } = await axios.get(`/api/sales${queryString ? `?${queryString}` : ''}`);
            return data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch sales'
            );
        }
    }
);

// Get revenue statistics
export const getRevenueStats = createAsyncThunk(
    'sales/getRevenueStats',
    async (period = 'month', { rejectWithValue }) => {
        try {
            const { data } = await axios.get(`/api/sales/stats?period=${period}`);
            return data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch revenue stats'
            );
        }
    }
);

const saleSlice = createSlice({
    name: 'sales',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearSuccess: (state) => {
            state.success = false;
        }
    },
    extraReducers: (builder) => {
        builder
            // Record Sale
            .addCase(recordSale.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(recordSale.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.sales = [action.payload.sale, ...state.sales];
            })
            .addCase(recordSale.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Get Sales
            .addCase(getSales.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getSales.fulfilled, (state, action) => {
                state.loading = false;
                state.sales = action.payload.sales;
            })
            .addCase(getSales.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Get Revenue Stats
            .addCase(getRevenueStats.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getRevenueStats.fulfilled, (state, action) => {
                state.loading = false;
                state.revenueStats = action.payload;
            })
            .addCase(getRevenueStats.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { clearError, clearSuccess } = saleSlice.actions;
export default saleSlice.reducer;
