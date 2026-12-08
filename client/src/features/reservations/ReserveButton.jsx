import { useRef, useState } from "react";
import { createReservation } from "../../api/libraryApi.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../components/common/index.jsx";
import { Button } from "../../components/ui/index.jsx";

/** Handles reservation pending, success, duplicate, and failure states. */
export default function ReserveButton({ bookId, copiesAvailable, onSuccess }) {
  const { student } = useAuth();
  const showToast = useToast();
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const submitting = useRef(false);

  async function reserve() {
    if (submitting.current || copiesAvailable < 1) return;
    submitting.current = true;
    setStatus("pending");
    setErrorMessage("");

    try {
      const response = await createReservation(student.id, bookId);
      setStatus("success");
      showToast("Reservation requested successfully.", "success");
      onSuccess?.(response.data);
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message);
      showToast(error.message, "danger");
    } finally {
      submitting.current = false;
    }
  }

  if (status === "success") {
    return <Button disabled>Reservation requested</Button>;
  }

  return (
    <div className="reserve-button-wrap">
      <Button
        disabled={copiesAvailable < 1 || status === "pending"}
        onClick={reserve}
        variant="secondary"
      >
        {status === "pending"
          ? "Requesting…"
          : copiesAvailable < 1
            ? "Currently unavailable"
            : "Reserve this book"}
      </Button>
      {errorMessage ? (
        <p role="alert" className="reserve-button-error">
          {errorMessage}
        </p>
      ) : null}
      {status === "error" ? (
        <Button variant="ghost" onClick={reserve}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
