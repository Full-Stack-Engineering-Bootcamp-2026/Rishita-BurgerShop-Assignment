import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { checkoutEvent, clearCart, previewBill } from '../actions';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
  const cart = useSelector(state => state.app.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [billPreview, setBillPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState('');
  const [successOrderId, setSuccessOrderId] = useState(null);

  useEffect(() => {
    const loadPreview = async () => {
      if (cart.length === 0) {
        setBillPreview(null);
        return;
      }
      try {
        setLoadingPreview(true);
        const result = await dispatch(previewBill(cart));
        setBillPreview(result);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load bill preview.');
      } finally {
        setLoadingPreview(false);
      }
    };
    loadPreview();
  }, [cart, dispatch]);

  const handlePayNow = async () => {
    if (cart.length === 0) {
      return;
    }

    const payload = {
      name: 'Walk-in Customer',
      email: 'customer@btechburger.local',
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity
      }))
    };

    try {
      setProcessingPayment(true);
      setError('');
      const result = await dispatch(checkoutEvent(payload));
      dispatch(clearCart());
      setSuccessOrderId(result.orderId);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="page">
      <h2 className="page-title">Checkout</h2>

      {cart.length === 0 && !successOrderId && <p>Your cart is empty.</p>}
      {loadingPreview && <p>Loading bill...</p>}
      {error && <p className="error-text">{error}</p>}

      {billPreview && !successOrderId && (
        <div className="bill-panel">
          <p><strong>Actual Bill:</strong> Rs {billPreview.actualTotal}</p>
          <p><strong>Optimized Bill:</strong> Rs {billPreview.optimizedTotal}</p>
          <p><strong>You Save:</strong> Rs {billPreview.savings}</p>
          <button className="btn primary" onClick={handlePayNow} disabled={processingPayment}>
            {processingPayment ? 'Processing...' : 'Pay Now'}
          </button>
        </div>
      )}

      {successOrderId && (
        <div className="bill-panel">
          <h3>Payment successful</h3>
          <p>Your order ID is #{successOrderId}.</p>
          <button className="btn light" onClick={() => navigate('/')}>Back to Home</button>
        </div>
      )}
    </div>
  );
};

export default Checkout;
