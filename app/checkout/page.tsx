import { StripeWrapper } from "../components/StripeWrapper";
import { CheckoutForm } from "../components/CheckoutForm";

export default function CheckoutPage() {
  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Checkout </h1>
      <StripeWrapper>
        <CheckoutForm />
      </StripeWrapper>
    </div>
  );
}
