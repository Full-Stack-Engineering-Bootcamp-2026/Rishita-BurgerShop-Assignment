import { createStore, applyMiddleware, combineReducers } from 'redux';
import { thunk } from 'redux-thunk';

const CART_STORAGE_KEY = 'btechburger_cart';

const clampQuantity = (quantity) => Math.max(1, Math.min(9, quantity));

const loadPersistedCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item) => item?.product?.id && typeof item.quantity === 'number')
      .map((item) => ({ ...item, quantity: clampQuantity(item.quantity) }));
  } catch {
    return [];
  }
};

const initialState = {
  products: [],
  combos: [],
  cart: loadPersistedCart(),
  orders: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };

    case 'SET_COMBOS':
      return { ...state, combos: action.payload };

    case 'ADD_TO_CART': {
      const incomingQty = clampQuantity(action.payload.quantity);
      const existing = state.cart.find((item) => item.product.id === action.payload.product.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.payload.product.id
              ? { ...item, quantity: clampQuantity(item.quantity + incomingQty) }
              : item
          )
        };
      }
      return { ...state, cart: [...state.cart, { ...action.payload, quantity: incomingQty }] };
    }

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.product.id === action.payload.productId
            ? { ...item, quantity: clampQuantity(action.payload.quantity) }
            : item
        )
      };

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter((item) => item.product.id !== action.payload)
      };

    case 'CLEAR_CART':
      return { ...state, cart: [] };

    case 'SET_ORDERS':
      return { ...state, orders: action.payload };

    default:
      return state;
  }
};

const rootReducer = combineReducers({
  app: reducer
});

const store = createStore(rootReducer, applyMiddleware(thunk));

store.subscribe(() => {
  try {
    const cart = store.getState().app.cart;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore localStorage write errors.
  }
});

export default store;
