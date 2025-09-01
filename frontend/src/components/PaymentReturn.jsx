import { useContext, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { apiUrl, userToken } from "./common/http";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { CartContext } from "./context/Cart";

export default function PaymentReturn() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);

  // Guard so effect only runs once
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return; // prevent double-run
    hasProcessed.current = true;

    const token = searchParams.get("token");
    const payerId = searchParams.get("PayerID");

    if (!token || !payerId) {
      Swal.fire({
        icon: "error",
        title: "Missing payment details",
        text: "We couldn’t verify your PayPal return.",
        confirmButtonText: "Go back",
      }).then(() => navigate("/cart"));
      return;
    }

    Swal.fire({
      title: "Processing your payment",
      text: "Please wait while we confirm your order…",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading(),
    });

    // Capture PayPal, then save order
    fetch(`${apiUrl}/paypal/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken()}`,
      },
      body: JSON.stringify({ orderID: token }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(async (data) => {
        if (data.status !== "COMPLETED") {
          throw new Error("Payment not completed");
        }

        const checkoutPayload = JSON.parse(localStorage.getItem("checkout_payload"));
        if (!checkoutPayload) throw new Error("Checkout data missing");

        const saveRes = await fetch(`${apiUrl}/save-order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken()}`,
          },
          body: JSON.stringify({
            ...checkoutPayload,
            payment_status: "paid",
            status: "pending",
          }),
        });

        const saveResult = await saveRes.json();
        if (!saveRes.ok || saveResult.status !== 200) {
          throw new Error(saveResult.message || "Failed to save order");
        }

        clearCart();
        localStorage.removeItem("checkout_payload");

        Swal.fire({
          icon: "success",
          title: "Payment confirmed",
          text: "Redirecting to your order confirmation…",
          timer: 1200,
          showConfirmButton: false,
        });

        setTimeout(() => {
          navigate(`/order/confirmation/${saveResult.id}`);
        }, 900);
      })
      .catch((err) => {
        Swal.fire({
    icon: "error",
    title: "Something went wrong",
    text: err.message || "Please try again.",
    confirmButtonText: "Go back to checkout"
  }).then(() => navigate("/checkout"));
      });
  }, [searchParams, navigate, clearCart]);

  return (
    <div className="d-flex vh-100 vw-100 justify-content-center align-items-center bg-light">
      <div className="text-center">
        <div className="spinner-border" style={{ width: "3rem", height: "3rem" }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <h4 className="mt-3 mb-0">Processing your payment…</h4>
        <p className="text-muted">Please wait while we confirm your order.</p>
      </div>
    </div>
  );
}
