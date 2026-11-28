import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { formatMoney } from "../helpers";
import { BUILDER_STEPS } from "../constants";

function Builder() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [choices, setChoices] = useState({ base: null, sauce: null, cheese: null, vegetable: [] });
  const [message, setMessage] = useState(null);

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

  const step = BUILDER_STEPS[stepIndex];
  const isLastStep = stepIndex === BUILDER_STEPS.length - 1;

  // Only the options of the current step
  const options = items.filter(function (item) {
    return item.category === step.category;
  });

  function updateChoice(category, value) {
    const newChoices = {
      base: choices.base,
      sauce: choices.sauce,
      cheese: choices.cheese,
      vegetable: choices.vegetable
    };
    newChoices[category] = value;
    setChoices(newChoices);
  }

  function chooseOption(item) {
    if (step.multiple) {
      // Vegetables: tap once to add, tap again to remove
      const current = choices.vegetable;
      let newList;

      if (current.includes(item._id)) {
        newList = current.filter(function (id) {
          return id !== item._id;
        });
      } else {
        newList = current.concat(item._id);
      }
      updateChoice("vegetable", newList);
    } else {
      updateChoice(step.category, item._id);
    }
  }

  function isSelected(item) {
    if (step.multiple) {
      return choices.vegetable.includes(item._id);
    }
    return choices[step.category] === item._id;
  }

  // The price of everything chosen so far
  function getTotal() {
    const chosenIds = [choices.base, choices.sauce, choices.cheese].concat(choices.vegetable);
    let total = 0;

    for (let i = 0; i < items.length; i++) {
      if (chosenIds.includes(items[i]._id)) {
        total += items[i].price;
      }
    }
    return total;
  }

  // The vegetables step may stay empty, the other steps need a choice
  const canContinue = step.multiple || choices[step.category] !== null;

  function goNext() {
    if (!canContinue) {
      return;
    }

    if (isLastStep) {
      navigate("/summary", {
        state: {
          name: "Your custom pizza",
          baseId: choices.base,
          sauceId: choices.sauce,
          cheeseId: choices.cheese,
          vegetableIds: choices.vegetable
        }
      });
    } else {
      setStepIndex(stepIndex + 1);
    }
  }

  function goBack() {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">Build Your Own Pizza</h1>

      <ol className="progress">
        {BUILDER_STEPS.map(function (item, index) {
          let className = "progress-step";
          if (index < stepIndex) {
            className += " progress-done";
          }
          if (index === stepIndex) {
            className += " progress-active";
          }
          return (
            <li key={item.category} className={className}>
              {index + 1}
            </li>
          );
        })}
      </ol>

      <h2 className="section-title">
        Step {stepIndex + 1} of {BUILDER_STEPS.length}: {step.title}
      </h2>
      {step.multiple && <p className="hint">You can choose as many vegetables as you like.</p>}

      <Message message={message} />

      <div className="option-list">
        {options.map(function (item) {
          let className = "option";
          if (isSelected(item)) {
            className += " option-selected";
          }
          if (!item.inStock) {
            className += " option-disabled";
          }

          return (
            <button
              type="button"
              key={item._id}
              className={className}
              disabled={!item.inStock}
              onClick={function () { chooseOption(item); }}
            >
              <span className="option-name">{item.name}</span>
              <span className="option-price">
                {item.inStock ? formatMoney(item.price) : "Out of stock"}
              </span>
            </button>
          );
        })}
      </div>

      <p className="running-total">Total so far: {formatMoney(getTotal())}</p>

      <div className="actions-row">
        <button type="button" className="button button-secondary" onClick={goBack} disabled={stepIndex === 0}>
          Back
        </button>
        <button type="button" className="button" onClick={goNext} disabled={!canContinue}>
          {isLastStep ? "Review Order" : "Next"}
        </button>
      </div>
    </main>
  );
}

export default Builder;
