"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { formatCedis } from "@/lib/money";
import { GHANA_REGIONS } from "@/lib/ghana";
import { placeOrder, type CheckoutResult } from "./actions";

type Zone = { name: string; regions: string[]; fee: number; eta: string };

export function CheckoutForm({ zones, pickup, cod, paystack }: { zones: Zone[]; pickup: string | null; cod: string | null; paystack: boolean }) {
  const { lines, ready, subtotal, clear } = useCart();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [region, setRegion] = useState("");
  const [payment, setPayment] = useState<"paystack" | "cod">(paystack ? "paystack" : "cod");
  const [result, setResult] = useState<Extract<CheckoutResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();

  const zone = useMemo(() => zones.find((z) => z.regions.includes(region)), [zones, region]);
  const deliveryFee = fulfilment === "pickup" ? 0 : (zone?.fee ?? 0);
  const total = subtotal + deliveryFee;
  const errors = result?.fieldErrors ?? {};

  if (!ready) return <div className="min-h-96" />;
  if (!lines.length) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h2 className="mb-2 text-2xl">Your cart is empty</h2>
        <Link href="/shop" className="btn-primary mt-4">
          Browse the shop
        </Link>
      </div>
    );
  }
  if (!paystack && !cod) {
    return <p className="card p-8">Online ordering is temporarily unavailable. Please contact us to place an order.</p>;
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    startTransition(async () => {
      const res = await placeOrder({
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        fulfilment,
        region: fulfilment === "delivery" ? region : "",
        city: get("city"),
        address: get("address"),
        notes: get("notes"),
        payment,
        items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
      });
      if (res.ok) {
        // Pay-on-delivery orders are complete now; Paystack carts are cleared once payment succeeds.
        if (payment === "cod") clear();
        window.location.assign(res.redirectTo);
      } else {
        setResult(res);
        requestAnimationFrame(() => document.getElementById("checkout-error")?.focus());
      }
    });
  }

  const radio =
    "flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] border-line bg-white p-4 transition has-[:checked]:border-forest has-[:checked]:ring-1 has-[:checked]:ring-forest";

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-8 lg:grid-cols-[1fr_380px]" noValidate>
      <div className="grid gap-8">
        {result && (
          <div id="checkout-error" tabIndex={-1} role="alert" className="rounded-xl border border-[#F5C3A8] bg-[#FDECE4] px-5 py-4 text-[#8A2E05]">
            {result.error}
          </div>
        )}

        <fieldset className="card p-6 sm:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl font-bold text-forest">Your details</legend>
          <div className="grid gap-x-5 sm:grid-cols-2">
            <Field label="Full name" name="name" error={errors.name} autoComplete="name" required className="sm:col-span-2" />
            <Field label="Phone / WhatsApp" name="phone" type="tel" error={errors.phone} autoComplete="tel" placeholder="024 123 4567" required />
            <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" required hint="For your order confirmation and receipt." />
          </div>
        </fieldset>

        <fieldset className="card p-6 sm:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl font-bold text-forest">Delivery</legend>
          <div className="mb-5 grid gap-3">
            <label className={radio}>
              <input type="radio" name="fulfilment" checked={fulfilment === "delivery"} onChange={() => setFulfilment("delivery")} className="mt-1 accent-forest" />
              <span>
                <strong>Deliver to me</strong>
                <span className="block text-sm text-ink-soft">Delivery fee depends on your region.</span>
              </span>
            </label>
            {pickup && (
              <label className={radio}>
                <input type="radio" name="fulfilment" checked={fulfilment === "pickup"} onChange={() => setFulfilment("pickup")} className="mt-1 accent-forest" />
                <span>
                  <strong>{pickup}</strong>
                  <span className="block text-sm text-ink-soft">We&rsquo;ll call you when your order is ready.</span>
                </span>
              </label>
            )}
          </div>

          {fulfilment === "delivery" && (
            <div className="grid gap-x-5 sm:grid-cols-2">
              <label className="field">
                <span>
                  Region <span className="text-harvest">*</span>
                </span>
                <select className="input" value={region} onChange={(e) => setRegion(e.target.value)} aria-invalid={Boolean(errors.region)} required>
                  <option value="">Choose your region…</option>
                  {GHANA_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {errors.region && <span className="hint text-harvest-600">{errors.region}</span>}
                {region && zone && (
                  <span className="hint">
                    {zone.name}: {formatCedis(zone.fee)}
                    {zone.eta && ` · ${zone.eta}`}
                  </span>
                )}
                {region && !zone && <span className="hint text-harvest-600">We don&rsquo;t deliver here yet — please contact us.</span>}
              </label>
              <Field label="Town / city" name="city" error={errors.city} autoComplete="address-level2" required />
              <Field
                label="Address or landmark"
                name="address"
                error={errors.address}
                autoComplete="street-address"
                required
                className="sm:col-span-2"
                hint="Street, house number or a well-known landmark. GhanaPost GPS address welcome."
              />
            </div>
          )}
          <label className="field mb-0">
            <span>Order notes (optional)</span>
            <textarea name="notes" className="input min-h-24" placeholder="Delivery instructions, best time to call…" />
          </label>
        </fieldset>

        <fieldset className="card p-6 sm:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl font-bold text-forest">Payment</legend>
          <div className="grid gap-3">
            {paystack && (
              <label className={radio}>
                <input type="radio" name="payment" checked={payment === "paystack"} onChange={() => setPayment("paystack")} className="mt-1 accent-forest" />
                <span>
                  <strong>Mobile Money or card</strong>
                  <span className="block text-sm text-ink-soft">MTN MoMo, Telecel Cash, AirtelTigo Money, Visa or Mastercard — secured by Paystack.</span>
                </span>
              </label>
            )}
            {cod && (
              <label className={radio}>
                <input type="radio" name="payment" checked={payment === "cod"} onChange={() => setPayment("cod")} className="mt-1 accent-forest" />
                <span>
                  <strong>{cod}</strong>
                  <span className="block text-sm text-ink-soft">Pay when your order arrives or when you pick it up.</span>
                </span>
              </label>
            )}
          </div>
        </fieldset>
      </div>

      <aside className="card p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 text-2xl">Order summary</h2>
        <ul className="mb-4 grid gap-3 border-b border-line pb-4">
          {lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3 text-[0.95rem]">
              <span>
                {l.qty} × {l.name} <span className="text-ink-soft">({l.variantLabel})</span>
              </span>
              <span className="font-semibold whitespace-nowrap">{formatCedis(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid gap-2 text-[0.95rem]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatCedis(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{fulfilment === "pickup" ? "Pickup" : "Delivery"}</dt>
            <dd>{fulfilment === "pickup" ? "Free" : zone ? formatCedis(zone.fee) : "Choose region"}</dd>
          </div>
          <div className="mt-2 flex justify-between border-t border-line pt-3 text-lg font-bold">
            <dt>Total</dt>
            <dd>{formatCedis(total)}</dd>
          </div>
        </dl>
        <button type="submit" className="btn-primary mt-6 w-full" disabled={pending || (fulfilment === "delivery" && Boolean(region) && !zone)}>
          {pending ? "Placing order…" : payment === "paystack" ? `Pay ${formatCedis(total)}` : "Place order"}
        </button>
        <p className="mt-3 text-center text-xs text-ink-soft">
          By placing your order you agree to our{" "}
          <Link href="/terms" className="underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
      </aside>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  className = "",
  ...props
}: { label: string; name: string; error?: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`field ${className}`}>
      <span>
        {label} {props.required && <span className="text-harvest">*</span>}
      </span>
      <input name={name} className="input" aria-invalid={Boolean(error)} {...props} />
      {error ? <span className="hint text-harvest-600">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </label>
  );
}
