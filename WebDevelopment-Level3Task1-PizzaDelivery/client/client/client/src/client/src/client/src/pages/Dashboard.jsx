import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../AuthContext";
import Message from "../components/Message";
import StatusSteps from "../components/StatusSteps";
import { formatMoney, formatDate, shortId } from "../helpers";
import { POLL_INTERVAL, MS_PER_SECOND } from "../constants";

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [varieties, setVarieties] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState(null);

  // Load the ready-made pizzas once
  useEffect(function () {
    async function loadVarieties() {
      try {
        const data = await apiRequest("/varieties", "GET");
        setVarieties(data);
      } catch (error) {
        setMessage({ type: "error", text: error.message });
      }
    }

    loadVarieties();
  }, []);

  // Load my orders now and again every few seconds, so the status updates live
  useEffect(function () {
    let stopped = false;

    async function loadOrders() {
      try {
        const data = await apiRequest("/orders/my", "GET");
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

  function orderVariety(variety) {
    navigate("/summary", {
      state: {
        name: variety.name,
        baseId: variety.baseId,
        sauceId: variety.sauceId,
        cheeseId: variety.cheeseId,
        vegetableIds: variety.vegetableIds
      }
    });
  }

  const justOrdered = location.state && location.state.justOrdered;

  return (
    <main className="page">
      <h1 className="page-title">Hi, {user.name}!</h1>

      {justOrdered && (
        <p className="message message-success">Payment successful! Your order has been received.</p>
      )}

      <h2 className="section-title">Available Pizzas</h2>
      <Message message={message} />

      <div className="variety-list">
        {varieties.map(function (variety) {
          return (
            <div className="card variety-card" key={variety._id}>
              <h3>{variety.name}</h3>
              <p>{variety.description}</p>
              <p className="ingredients">{variety.ingredients.join(", ")}</p>
              <p className="price">{formatMoney(variety.price)}</p>

              {variety.available ? (
                <button type="button" className="button" onClick={function () { orderVariety(variety); }}>
                  Order This
                </button>
              ) : (
                <p className="out-of-stock">Currently out of stock</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="card build-own">
        <h3>Want something different?</h3>
        <p>Choose your own base, sauce, cheese and vegetables.</p>
        <Link to="/build" className="button button-secondary">Build Your Own Pizza</Link>
      </div>

      <h2 className="section-title">My Orders</h2>
      <p className="live-note">
        The status updates by itself every {POLL_INTERVAL / MS_PER_SECOND} seconds.
      </p>

      {orders.length === 0 && (
        <p className="empty-message">You have no orders yet. Pick a pizza above to get started!</p>
      )}

      {orders.map(function (order) {
        const names = order.items.map(function (entry) {
          return entry.name;
        });

        return (
          <div className="card order-card" key={order._id}>
            <div className="order-header">
              <strong>Order #{shortId(order._id)}</strong>
              <span>{formatDate(order.createdAt)}</span>
            </div>

            <StatusSteps status={order.status} />

            <p className="ingredients">{names.join(", ")}</p>
            <p className="price">{formatMoney(order.totalPrice)}</p>
          </div>
        );
      })}
    </main>
  );
}

export default Dashboard;
