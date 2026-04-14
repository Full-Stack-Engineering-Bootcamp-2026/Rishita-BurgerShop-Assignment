import { createStore, applyMiddleware, combineReducers } from 'redux';
import { thunk } from 'redux-thunk';   // ✅ correct

const initialState = {
  products: [],
  cart: [],
  orders: [],
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };

    case 'ADD_TO_CART': {
      const existing = state.cart.find(item => item.product.id === action.payload.product.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.product.id === action.payload.product.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, action.payload] };
    }

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.product.id === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.product.id !== action.payload),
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
  app: reducer,
});

const store = createStore(rootReducer, applyMiddleware(thunk)); // ✅ works now

export default store;