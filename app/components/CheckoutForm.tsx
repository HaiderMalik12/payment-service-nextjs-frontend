"use client";

import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { FormEvent, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setMessage(null);

    try {
      const orderRes = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: [
            { productId: "27b23823-ef7a-41b9-a832-e63c6d3d5ae5", quantity: 2 },
            { productId: "f307b296-7f83-44bf-ae54-292ff267362a", quantity: 2 },
          ],
        }),
      });

      if (!orderRes.ok) {
        const text = await orderRes.text();
        console.error("order error", text);
        throw new Error("Failed to creat order");
      }

      const orderData = await orderRes.json();

      console.log("orderData", orderData);

      const orderId = orderData.id ?? orderData.orderId;

      const totalAmount = parseFloat(orderData.totalAmount);

      if (!orderId || !totalAmount) {
        console.error("Order response", orderData);
        throw new Error("Order response missing orderid or total amount");
      }
      console.log("Order created", { orderId, totalAmount });

      const paymentRes = await fetch(`${API_BASE_URL}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          amount: totalAmount,
          provider: "stripe",
        }),
      });

      console.log("Payment response. status", paymentRes.status);

      if (!paymentRes.ok) {
        const text = await paymentRes.text();
        console.error("Payment error", text);
        throw new Error("Failed to create payment");
      }

      const paymentData = await paymentRes.json();
      const clientSecret = paymentData.clientSecret;

      if (!clientSecret) {
        console.error("Payment Response", paymentData);
        throw new Error("Missing Client Secret from payment api");
      }
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error("CardElement not found");
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: "Test User",
            },
          },
        }
      );

      if (error) {
        console.error(error);
        setMessage(error.message || "Payment Failed");
        setLoading(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        setMessage(
          `Pament Succeeded Stripe id ${paymentIntent.id} OrderId ${orderId}`
        );
      } else {
        setMessage(`Payment Status: ${paymentIntent?.status}`);
      }
    } catch (error: any) {
      console.error(error);
      setMessage(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <CardElement options={{ hidePostalCode: true }} />

      <button
        type="submit"
        disabled={!stripe || loading}
        className="border px-4 py-2 rounded"
      >
        {loading ? "Processing_" : "Pay"}
      </button>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </form>
  );
}
