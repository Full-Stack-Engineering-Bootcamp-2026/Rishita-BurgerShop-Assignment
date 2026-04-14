import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

export const fetchProducts = () => async (dispatch) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`);
    dispatch({ type: 'SET_PRODUCTS', payload: response.data });
  } catch (error) {
    console.error('Failed to fetch products', error);
  }
};

export const fetchOrders = () => async (dispatch) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/orders`);
    dispatch({ type: 'SET_ORDERS', payload: response.data });
  } catch (error) {
    console.error('Failed to fetch orders', error);
  }
};

export const fetchCombos = () => async (dispatch) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/combos`);
    dispatch({ type: 'SET_COMBOS', payload: response.data });
  } catch (error) {
    console.error('Failed to fetch combos', error);
  }
};

export const addToCart = (product, quantity) => ({
  type: 'ADD_TO_CART',
  payload: { product, quantity },
});

export const updateCartQuantity = (productId, quantity) => ({
  type: 'UPDATE_CART_QUANTITY',
  payload: { productId, quantity },
});

export const removeFromCart = (productId) => ({
  type: 'REMOVE_FROM_CART',
  payload: productId,
});

export const clearCart = () => ({
  type: 'CLEAR_CART',
});

export const checkoutEvent = (checkoutRequest) => async () => {
    const response = await axios.post(`${API_BASE_URL}/billing/checkout`, checkoutRequest);
    return response.data;
};

export const previewBill = (cartItems) => async () => {
  const payload = {
    items: cartItems.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity
    }))
  };
  const response = await axios.post(`${API_BASE_URL}/billing/preview`, payload);
  return response.data;
};
