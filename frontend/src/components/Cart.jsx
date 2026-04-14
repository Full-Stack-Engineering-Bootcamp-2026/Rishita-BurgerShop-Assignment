import React, { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateCartQuantity, removeFromCart, clearCart, previewBill } from '../actions';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const cart = useSelector(state => state.app.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [billPreview, setBillPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState('');

  const fetchPreview = async () => {
    if (cart.length === 0) {
      setBillPreview(null);
      setPreviewError('');
      return;
    }
    try {
      setLoadingPreview(true);
      setPreviewError('');
      const result = await dispatch(previewBill(cart));
      setBillPreview(result);
    } catch (error) {
      setPreviewError(error.response?.data?.message || 'Unable to generate bill preview.');
    } finally {
      setLoadingPreview(false);
    }
  };

  useEffect(() => {
    fetchPreview();
  }, [cart]);

  const handleUpdateQty = (id, qty) => {
    if (qty >= 1 && qty <= 9) {
      dispatch(updateCartQuantity(id, qty));
    }
  };

  const totalItems = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  return (
    <div className="page">
      <h2 className="page-title">Your Cart (Total Items: {totalItems})</h2>
      {cart.length === 0 ? <p>Cart is empty</p> : (
        <div className="table-wrap">
          <table className="cart-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.product.id}>
                  <td>{item.product.name}</td>
                  <td>Rs {item.product.price}</td>
                  <td>
                    <div className="qty-row compact">
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQty(item.product.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQty(item.product.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <button className="btn light" onClick={() => dispatch(removeFromCart(item.product.id))}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bill-panel">
            <h3 className="section-title">Bill Before Checkout</h3>
            {loadingPreview && <p>Calculating best bill...</p>}
            {previewError && <p className="error-text">{previewError}</p>}
            {billPreview && (
              <>
                <p><strong>Actual Bill:</strong> Rs {billPreview.actualTotal}</p>
                <p><strong>Optimized Bill:</strong> Rs {billPreview.optimizedTotal}</p>
                <p><strong>You Save:</strong> Rs {billPreview.savings}</p>

                <h4>Applied Combos</h4>
                {billPreview.appliedComboDetails?.length > 0 ? (
                  <ul className="plain-list">
                    {billPreview.appliedComboDetails.map((combo, index) => (
                      <li key={`${combo.comboName}-${index}`}>
                        {combo.comboName} x{combo.quantityApplied} (Rs {combo.totalPrice}) - Products: {combo.productNames.join(', ')}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No combos can be applied.</p>
                )}
              </>
            )}
          </div>

          <div className="action-row">
            <button className="btn danger" onClick={() => dispatch(clearCart())}>Clear Cart</button>
            <button className="btn primary" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
