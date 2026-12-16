import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/cart');
      return res.data.cart || res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load cart');
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const res = await api.post('/cart', { productId, quantity });
      return res.data.cart || res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to add item');
    }
  }
);

export const updateCartQuantity = createAsyncThunk(
  'cart/updateCartQuantity',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/cart/${productId}`, { quantity });
      return res.data.cart || res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update quantity');
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/cart/${productId}`);
      return res.data.cart || res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
    }
  }
);

const calculateTotal = (items = []) =>
  items.reduce((sum, item) => {
    const price = item.product?.price ?? item.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalAmount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearCartState: (state) => {
      state.items = [];
      state.totalAmount = 0;
    },
  },
  extraReducers: (builder) => {
    const handleFulfilled = (state, action) => {
      state.loading = false;
      const items = action.payload?.items || action.payload || [];
      state.items = items;
      state.totalAmount = action.payload?.totalAmount ?? calculateTotal(items);
    };

    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, handleFulfilled)
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCart.fulfilled, handleFulfilled)
      .addCase(updateCartQuantity.fulfilled, handleFulfilled)
      .addCase(removeFromCart.fulfilled, handleFulfilled);
  },
});

export const { clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
