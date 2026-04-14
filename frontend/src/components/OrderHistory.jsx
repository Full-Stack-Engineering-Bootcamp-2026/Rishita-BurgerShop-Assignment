import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../actions';

const OrderHistory = () => {
  const dispatch = useDispatch();
  const orders = useSelector(state => state.app.orders) || [];

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const displayOrders = orders;

  return (
    <div className="page">
      <h2 className="page-title">Order History</h2>
      {displayOrders.length === 0 ? <p>No orders found.</p> : (
        <div className="orders-list">
          {displayOrders.map(order => (
            <div key={order.id} className="order-card">
              <h3>Order #{order.id}</h3>
              <p>Name: {order.userName}</p>
              <p>Email: {order.email}</p>
              <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
              <p>Actual Bill: Rs {order.actualBill}</p>
              <p>Optimized Bill: Rs {order.optimizedBill}</p>
              <p>Savings: Rs {order.savings}</p>
              
              <h4>Items:</h4>
              <ul className="plain-list">
                {order.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`}>
                    {item.productName} - Qty: {item.quantity} - Total: Rs {item.lineTotal}
                  </li>
                ))}
              </ul>

              <h4>Combos Applied:</h4>
              {order.appliedCombos && order.appliedCombos.length > 0 ? (
                <ul className="plain-list">
                  {order.appliedCombos.map(comboName => (
                    <li key={comboName}>{comboName}</li>
                  ))}
                </ul>
              ) : (
                <p>None</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
