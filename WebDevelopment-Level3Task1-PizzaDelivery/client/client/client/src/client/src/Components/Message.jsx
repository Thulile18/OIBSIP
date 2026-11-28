// Shows a green or red message box. A message looks like { type: "error", text: "..." }
function Message({ message }) {
  if (!message) {
    return null;
  }

  return (
    <p className={"message message-" + message.type} role="alert">
      {message.text}
    </p>
  );
}

export default Message;
