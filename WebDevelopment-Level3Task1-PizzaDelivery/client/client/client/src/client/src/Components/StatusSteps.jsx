import { ORDER_STATUSES } from "../constants";

// Shows the 3 steps of an order and highlights the current one
function StatusSteps({ status }) {
  const currentIndex = ORDER_STATUSES.indexOf(status);

  return (
    <ol className="status-steps">
      {ORDER_STATUSES.map(function (step, index) {
        let className = "status-step";
        if (index < currentIndex) {
          className += " status-done";
        }
        if (index === currentIndex) {
          className += " status-current";
        }

        return (
          <li key={step} className={className}>
            {step}
          </li>
        );
      })}
    </ol>
  );
}

export default StatusSteps;
