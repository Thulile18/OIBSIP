import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../AuthContext";
import Message from "../components/Message";
import { formatMoney } from "../helpers";
import { APP_NAME, PAISE_PER_RUPEE, RAZORPAY_SCRIPT, THEME_COLOR } from "../constants";

// Loads the Razorpay checkout script from the internet
function loadRazorpayScript() {
  return new Promise(function (resolve, reject) {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.onload = function () {
      resolve();
    };
    script.onerror = function () {
      reject(new Error("Could not load Razorpay. Please check your internet connection."));
    };
    document.body.appendChild(script);
  });
}

function Summary() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const selection = location.state;

  const [items, setItems] = useState([]);
  const [message, setMessage] = useState(null);
  const [paying, setPaying] = useState(false);
  const [mockOrder, setMockOrder] = useState(null);

  useEffect(function () {
    async function loadItems() {
      try {
        const data = await apiRequest("/items", "GET");
        setItems(data);
      } catch (error) {
        setMessage({ type: "error", text: error.message });
      }
    }

    loadItems();
  }, []);

  // Nothing was chosen (for example the page was opened directly)
  if (!selection) {
    return <Navigate to="/dashboard" replace />;
  }

  function findItem(id) {
    for (let i = 0; i < items.length; i++) {
      if (items[i]._id === id) {
        return items[i];
      }
    }
    return null;
  }

  // Put the chosen items in a list so they can be shown
  const chosen = [];
  const allIds = [selection.baseId, selection.sauceId, selection.cheeseId].concat(selection.vegetableIds);
  for (let i = 0; i < allIds.length; i++) {
    const item = findItem(allIds[i]);
    if (item) {
      chosen.push(item);
    }
  }

  let total = 0;
  for (let i = 0; i < chosen.length; i++) {
    total += chosen[i].price;
  }

  function goToDashboard() {
    navigate("/dashboard", { state: { justOrdered: true } });
  }

  // Opens the Razorpay test checkout window
  function openRazorpay(data) {
    const options = {
      key: data.keyId,
      amount: data.amount * PAISE_PER_RUPEE,
      currency: data.currency,
      name: APP_NAME,
      description: selection.name,
      order_id: data.razorpayOrderId,
      prefill: { name: user.name, email: user.email },
      theme: { color: THEME_COLOR },

      // Runs after a successful payment
      handler: async function (response) {
        try {
          await apiRequest("/orders/verify-payment", "POST", {
            orderId: data.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });
          goToDashboard();
        } catch (error) {
          setMessage({ type: "error", text: error.message });
          setPaying(false);
        }
      },

      // Runs when the person closes the window
      modal: {
        ondismiss: function () {
          setPaying(false);
        }
      }
    };

    const checkout = new window.Razorpay(options);
    checkout.on("payment.failed", function () {
      setMessage({ type: "error", text: "The payment failed. Please try again." });
      setPaying(false);
    });
    checkout.open();
  }

  async function handlePay() {
    setMessage(null);
    setPaying(true);

    try {
      const data = await apiRequest("/orders/checkout", "POST", {
        baseId: selection.baseId,
        sauceId: selection.sauceId,
        cheeseId: selection.cheeseId,
        vegetableIds: selection.vegetableIds
      });

      // Mock mode: show the test payment box instead of Razorpay
      if (data.mock) {
        setMockOrder(data);
        setPaying(false);
        return;
      }

      await loadRazorpayScript();
      openRazorpay(data);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
      setPaying(false);
    }
  }

  async function handleMockSuccess() {
    try {
      await apiRequest("/orders/" + mockOrder.orderId + "/mock-pay", "POST");
      goToDashboard();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
  }

  function handleMockFailure() {
    setMockOrder(null);
    setMessage({ type: "error", text: "The test payment failed. You can try again." });
  }

  return (
    <main className="page narrow">
      <h1 className="page-title">Order Summary</h1>

      <div className="card">
        <h2>{selection.name}</h2>

        <ul className="summary-list">
          {chosen.map(function (item) {
            return (
              <li className="summary-row" key={item._id}>
                <span>
                  {item.name} <small>({item.category})</small>
                </span>
                <span>{formatMoney(item.price)}</span>
              </li>
            );
          })}
        </ul>

        <p className="summary-total">
          <span>Total</span>
          <span>{formatMoney(total)}</span>
        </p>

        <Message message={message} />

        {mockOrder ? (
          <div className="mock-payment">
            <h3>Test payment (mock mode)</h3>
            <p>This stands in for the Razorpay test checkout. Choose what should happen.</p>
            <div className="actions-row">
              <button type="button" className="button button-success" onClick={handleMockSuccess}>
                Success
              </button>
              <button type="button" className="button button-danger" onClick={handleMockFailure}>
                Failure
              </button>
            </div>
          </div>
        ) : (
          <div className="actions-row">
            <button type="button" className="button" onClick={handlePay} disabled={paying || chosen.length === 0}>
              {paying ? "Please wait..." : "Pay " + formatMoney(total)}
            </button>
            <Link to="/dashboard" className="button button-secondary">Cancel</Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default Summary;
