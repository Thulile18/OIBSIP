import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { formatMoney, formatDate, shortId } from "../helpers";
import { ORDER_STATUSES, POLL_INTERVAL, MS_PER_SECOND } from "../constants";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState(null);

  // Load the orders now and again every few seconds, so new orders appear
  useEffect(function () {
    let stopped = false;

    async function loadOrders() {
      try {
        const data = await apiRequest("/orders", "GET");
        if (!stopped) {
          setOrders(data);
        }
      } catch (error) {
        // A failed check is ignored, the next one will try again
      }
    }

    loadOrders();
    const timer = setInterval(loadOrders, POLL_INTERVAL);

    return function () {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  async function changeStatus(orderId, newStatus) {
    setMessage(null);

    try {
      const updated = await apiRequest("/orders/" + orderId + "/status", "PATCH", { status: newStatus });

      // Update this order in the list straight away
      const newOrders = orders.map(function (order) {
        if (order._id === orderId) {
          order.status = updated.status;
        }
        return order;
      });
      setOrders(newOrders);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">Orders</h1>
      <p className="live-note">
        New orders appear by themselves every {POLL_INTERVAL / MS_PER_SECOND} seconds.
        When you change a status, the customer sees it on their dashboard.
      </p>

      <Message message={message} />

      {orders.length === 0 && (
        <p className="empty-message">No orders yet. They will show up here once customers pay.</p>
      )}

      {orders.map(function (order) {
        return (
          <div className="card order-card" key={order._id}>
            <div className="order-header">
              <strong>Order #{shortId(order._id)}</strong>
              <span>{formatDate(order.createdAt)}</span>
            </div>

            <p className="order-meta">
              {order.user ? order.user.name + " (" + order.user.email + ")" : "Unknown customer"}
            </p>

            <ul className="summary-list">
              {order.items.map(function (entry, index) {
                return (
                  <li className="summary-row" key={entry._id || index}>
                    <span>
                      {entry.name} <small>({entry.category})</small>
                    </span>
                    <span>{formatMoney(entry.price)}</span>
                  </li>
                );
              })}
            </ul>

            <p className="summary-total">
              <span>Total</span>
              <span>{formatMoney(order.totalPrice)}</span>
            </p>

            <div className="field">
              <label htmlFor={"status-" + order._id}>Status</label>
              <select
                id={"status-" + order._id}
                value={order.status}
                onChange={function (event) { changeStatus(order._id, event.target.value); }}
              >
                {ORDER_STATUSES.map(function (status) {
                  return (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        );
      })}
    </main>
  );
}

export default AdminOrders;
