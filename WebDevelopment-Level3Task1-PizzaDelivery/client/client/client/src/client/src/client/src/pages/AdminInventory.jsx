import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { formatMoney } from "../helpers";
import { CATEGORIES } from "../constants";

// One line of the inventory: the name, the stock and the limit
function InventoryRow({ item, onSaved }) {
  const [stock, setStock] = useState(String(item.stock));
  const [threshold, setThreshold] = useState(String(item.threshold));
  const [feedback, setFeedback] = useState(null);

  const isLow = item.stock < item.threshold;

  // When the server sends new numbers (for example after an order), show them
  useEffect(function () {
    setStock(String(item.stock));
    setThreshold(String(item.threshold));
  }, [item.stock, item.threshold]);

  async function handleSave() {
    setFeedback(null);

    if (stock.trim() === "" || threshold.trim() === "") {
      setFeedback({ type: "error", text: "Please enter both numbers." });
      return;
    }

    try {
      const updated = await apiRequest("/inventory/" + item._id, "PATCH", {
        stock: Number(stock),
        threshold: Number(threshold)
      });
      onSaved(updated);
      setFeedback({ type: "success", text: "Saved" });
    } catch (error) {
      setFeedback({ type: "error", text: error.message });
    }
  }

  return (
    <div className="inventory-row">
      <div className="inventory-name">
        <strong>{item.name}</strong>
        <span className="hint">{formatMoney(item.price)}</span>
        {isLow ? (
          <span className="badge badge-low">Low stock</span>
        ) : (
          <span className="badge badge-ok">OK</span>
        )}
      </div>

      <div className="inventory-fields">
        <label>
          Stock
          <input type="number" min="0" value={stock} onChange={function (e) { setStock(e.target.value); }} />
        </label>

        <label>
          Alert below
          <input type="number" min="0" value={threshold} onChange={function (e) { setThreshold(e.target.value); }} />
        </label>

        <button type="button" className="button button-small" onClick={handleSave}>Save</button>
      </div>

      <Message message={feedback} />
    </div>
  );
}

function AdminInventory() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState(null);

  async function loadItems() {
    try {
      const data = await apiRequest("/inventory", "GET");
      setItems(data);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
  }

  useEffect(function () {
    loadItems();
  }, []);

  // Put one updated item back into the list
  function handleSaved(updatedItem) {
    const newItems = items.map(function (item) {
      if (item._id === updatedItem._id) {
        return updatedItem;
      }
      return item;
    });
    setItems(newItems);
  }

  return (
    <main className="page">
      <h1 className="page-title">Inventory</h1>
      <p className="subtitle">
        Stock goes down by itself after every paid order. You can also change it by hand.
        When an item falls below its limit, an email is sent to the admin.
      </p>

      <button type="button" className="button button-small button-secondary" onClick={loadItems}>
        Refresh
      </button>

      <Message message={message} />

      {CATEGORIES.map(function (category) {
        const categoryItems = items.filter(function (item) {
          return item.category === category.key;
        });

        return (
          <section className="card category-block" key={category.key}>
            <h2 className="section-title">{category.label}</h2>
            {categoryItems.map(function (item) {
              return <InventoryRow key={item._id} item={item} onSaved={handleSaved} />;
            })}
          </section>
        );
      })}
    </main>
  );
}

export default AdminInventory;
