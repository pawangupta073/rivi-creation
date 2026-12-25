
import { useState, type FormEvent } from "react";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { money, orderSchema } from "@/lib/gifts";
import { supabase } from "@/lib/supabase";

type OrderProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export function OrderModal({
  product,
  onClose,
}: {
  product: OrderProduct | null;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!product || isSubmitting) return;

    const data = Object.fromEntries(
      new FormData(event.currentTarget)
    );

    const result = orderSchema.safeParse({
      ...data,
      quantity,
      productId: product.id,
    });

    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            String(issue.path[0]),
            issue.message,
          ])
        )
      );
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const generatedOrderNumber =
      `RIVI-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const { error } = await supabase.from("orders").insert({
        order_number: generatedOrderNumber,
        customer_name: result.data.name,
        phone: result.data.phone,
        delivery_address: result.data.address,
        product_name: product.name,
        quantity: result.data.quantity,
        unit_price: product.price,
        total_amount: product.price * result.data.quantity,
        special_instructions: result.data.instructions || "",
        status: "pending",
      });

      if (error) {
        console.error("Supabase order error:", error);
        throw error;
      }

      setOrderNumber(generatedOrderNumber);
      setSuccess(true);
    } catch (error) {
      console.error("Order submission failed:", error);

      setErrors({
        form: "We could not submit your order. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={Boolean(product)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="order-dialog">
        {success ? (
          <div className="order-success">
            <span className="success-icon">
              <Check />
            </span>

            <DialogTitle>
              Your gift is one step closer.
            </DialogTitle>

            <DialogDescription>
              Your order has been successfully placed with RIVI CREATION.
            </DialogDescription>

            <p>
              Your order number: <strong>{orderNumber}</strong>
            </p>

            <p>
              Thank you for choosing something made with love.
            </p>

            <Button variant="rose" onClick={onClose}>
              Continue exploring <Heart />
            </Button>
          </div>
        ) : (
          <>
            <div className="order-product">
              {product && (
                <img
                  src={product.image}
                  alt={product.name}
                  width={1024}
                  height={1280}
                />
              )}

              <div>
                <span className="eyebrow">
                  A LITTLE SOMETHING SPECIAL
                </span>

                <DialogTitle>{product?.name}</DialogTitle>

                <DialogDescription>
                  Handcrafted, just for your special moment.
                </DialogDescription>

                <span className="order-price">
                  {money(product?.price ?? 0)}
                </span>
              </div>
            </div>

            <form
              onSubmit={submit}
              noValidate
              className="order-form"
            >
              <div className="quantity-row">
                <label>Quantity</label>

                <div className="quantity-control">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease quantity"
                    disabled={quantity === 1 || isSubmitting}
                    onClick={() => setQuantity((q) => q - 1)}
                  >
                    <Minus />
                  </Button>

                  <output aria-label="Quantity">
                    {quantity}
                  </output>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Increase quantity"
                    disabled={quantity === 99 || isSubmitting}
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    <Plus />
                  </Button>
                </div>

                <strong>
                  {money((product?.price ?? 0) * quantity)}
                </strong>
              </div>

              <div className="form-pair">
                {(["name", "phone"] as const).map((field) => (
                  <label key={field}>
                    {field === "name"
                      ? "Customer name"
                      : "Phone number"}

                    <Input
                      name={field}
                      autoComplete={
                        field === "name" ? "name" : "tel"
                      }
                      type={field === "phone" ? "tel" : "text"}
                      maxLength={field === "name" ? 100 : 20}
                      placeholder={
                        field === "name"
                          ? "Your full name"
                          : "Your phone number"
                      }
                      aria-invalid={Boolean(errors[field])}
                      disabled={isSubmitting}
                    />

                    {errors[field] && (
                      <span className="field-error">
                        {errors[field]}
                      </span>
                    )}
                  </label>
                ))}
              </div>

              <label>
                Delivery address

                <Textarea
                  name="address"
                  autoComplete="street-address"
                  maxLength={500}
                  placeholder="House, street, city and postal code"
                  aria-invalid={Boolean(errors["address"])}
                  disabled={isSubmitting}
                />

                {errors["address"] && (
                  <span className="field-error">
                    {errors["address"]}
                  </span>
                )}
              </label>

              <label>
                Special instructions{" "}
                <span className="optional">(optional)</span>

                <Textarea
                  name="instructions"
                  maxLength={1000}
                  placeholder="An occasion, a personal message, a favourite colour…"
                  disabled={isSubmitting}
                />

                {errors["instructions"] && (
                  <span className="field-error">
                    {errors["instructions"]}
                  </span>
                )}
              </label>

              {errors["form"] && (
                <p className="field-error" role="alert">
                  {errors["form"]}
                </p>
              )}

              <Button
                variant="rose"
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Submitting Order..."
                  : "Place Order"}
                {!isSubmitting && <ShoppingBag />}
              </Button>

              <p className="local-note">
                Your order will be submitted securely to RIVI CREATION.
                No payment is taken.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
