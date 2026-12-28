"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Pencil, X } from "lucide-react";
import { useRequireApproved } from "@/components/auth/withAuth";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useAddresses, useCreateAddress, useUpdateAddress, type Address } from "@/hooks/useAddresses";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { AddressFields } from "@/components/address/AddressFields";
import { useAddressForm } from "@/components/address/useAddressForm";
import { countryLabel } from "@/lib/addressForm";
import { useToast } from "@/components/shared/Toast";
import api from "@/lib/axios";
import { BILLING_PHONE_MESSAGE, STATE_REQUIRED_MESSAGE, missingBillingPhone, orderErrorMessage } from "@/lib/checkoutErrors";
import { useCartTax } from "@/hooks/useCartTax";

function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

// ─── Step Indicator ──────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = ["Cart", "Checkout", "Confirmation"];
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <div key={label} className="flex items-center">
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2.5">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : done
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {done ? "✓" : n}
              </span>
              <span
                className={`text-[12px] font-bold tracking-[0.04em] uppercase ${
                  active ? "text-cs-navy" : "sr-only text-muted-foreground sm:not-sr-only"
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span className="text-border text-[12px] select-none">→</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Address Card ─────────────────────────────────────────────────────────────

function AddressCard({
  address,
  selected,
  onSelect,
  onEdit,
}: {
  address: Address;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      className={`w-full rounded-[1rem] border p-4 text-left shadow-xs transition-colors cursor-pointer ${
        selected
          ? "border-primary bg-primary/5 ring-1 ring-primary/20"
          : "border-border hover:border-primary/50 bg-card"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {address.label && (
            <div className="text-[10px] font-medium tracking-[0.08em] uppercase text-muted-foreground mb-1">
              {address.label}
            </div>
          )}
          <div className="text-[13px] font-medium text-foreground">
            {address.first_name} {address.last_name}
          </div>
          {address.company && (
            <div className="text-[12px] text-muted-foreground">{address.company}</div>
          )}
          <div className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
            {address.address_1}
            {address.address_2 && <>, {address.address_2}</>}
            <br />
            {address.city}, {address.state} {address.postcode}
            <br />
            {countryLabel(address.country)}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            title="Edit address"
            aria-label="Edit address"
            className="-m-2 w-9 h-9 lg:m-0 lg:w-5 lg:h-5 flex items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Pencil size={11} />
          </button>
          {selected && (
            <span className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
              <Check size={11} className="text-primary-foreground" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Address Selector ─────────────────────────────────────────────────────────

function AddressSelector({
  title,
  addresses,
  selected,
  onSelect,
  onAdd,
  onEdit,
}: {
  title: string;
  addresses: Address[];
  selected: Address | null;
  onSelect: (addr: Address) => void;
  onAdd: () => void;
  onEdit: (addr: Address) => void;
}) {
  return (
    <div>
      <div className="text-[16px] font-extrabold tracking-tight text-cs-navy border-b border-border pb-2 mb-3">
        {title}
      </div>

      {addresses.length === 0 && (
        <p className="text-[12px] text-muted-foreground mb-3">No saved addresses.</p>
      )}

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {addresses.map((addr) => (
          <AddressCard
            key={addr.id}
            address={addr}
            selected={selected?.id === addr.id}
            onSelect={() => onSelect(addr)}
            onEdit={() => onEdit(addr)}
          />
        ))}
      </div>

      <button
        onClick={onAdd}
        className="flex min-h-10 lg:min-h-0 items-center gap-1.5 text-[13px] font-bold text-cs-red hover:text-cs-red-hover transition-colors"
      >
        <Plus size={12} />
        Add new address
      </button>
    </div>
  );
}

// ─── Address Modal ────────────────────────────────────────────────────────────

/**
 * Add / edit an address without leaving checkout. A real dialog: focus moves in when it
 * opens, Tab and Shift+Tab stay inside, the page behind can't be reached, Escape closes it, and focus goes back to
 * the button that opened it. Country and state are lists and each field shows its own error.
 */
function AddressModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Address;
  onSave: (addr: Address) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const toast = useToast();
  const { form, errors, general, formRef, setField, setCountry, validate, showSaveError } = useAddressForm(initial, { phoneRequired: true });
  const { mutateAsync: createAsync, isPending: isCreating } = useCreateAddress();
  const { mutateAsync: updateAsync, isPending: isUpdating } = useUpdateAddress();
  const isPending = isCreating || isUpdating;
  const trapRef = useFocusTrap<HTMLDivElement>({ onEscape: isPending ? undefined : onClose, inertSelector: "#page-top", initialFocus: "[data-field]" });

  // The page behind doesn't scroll while the dialog is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isPending || !validate()) return;
    try {
      const addr = initial ? await updateAsync({ id: initial.id, data: form }) : await createAsync(form);
      toast.success(initial ? "Address updated." : "Address saved and selected.");
      onSave(addr);
    } catch (error) {
      showSaveError(error);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isPending) onClose();
      }}
    >
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" />

      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-address-dialog
        className="relative flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-[1.5rem] border border-cs-border bg-card text-card-foreground shadow-xl sm:max-h-[90vh] sm:rounded-[1.5rem]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3 sm:px-6">
          <h2 id={titleId} className="text-[18px] font-extrabold tracking-tight text-cs-navy">
            {initial ? "Edit address" : "New address"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close"
            className="-mr-2 flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <p className="mb-4 text-[12px] text-muted-foreground">
              Fields marked <span className="text-destructive" aria-hidden="true">*</span>
              <span className="sr-only">with an asterisk</span> are required.
            </p>
            <AddressFields form={form} errors={errors} onChange={setField} onCountryChange={setCountry} phoneRequired />
            {general && (
              <p role="alert" className="mt-4 rounded-[0.75rem] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] leading-snug text-destructive">
                {general}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 border-t border-border px-4 py-3 sm:px-6">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-10 rounded-full bg-primary px-5 py-2 text-[14px] font-bold text-white shadow-xs transition-colors hover:bg-cs-red-hover disabled:opacity-50"
            >
              {isPending ? "Saving…" : initial ? "Update address" : "Save address"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="min-h-10 rounded-full px-3 py-2 text-[13px] font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

// ─── Shipping and tax rows ───────────────────────────────────────────────────

const SELECT_ADDRESS = "Select an address";

/**
 * Shipping has no rates yet: the backend records it as 0 and it is added when the order is processed. Until rules
 * exist the row says so instead of "TBD".
 */
function ShippingRow({ hasAddress }: { hasAddress: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-[12.5px]">
      <span className="text-muted-foreground">Shipping</span>
      <span className={hasAddress ? "text-foreground" : "text-muted-foreground"}>{hasAddress ? "Added on processing" : SELECT_ADDRESS}</span>
    </div>
  );
}

// ─── Tax row ─────────────────────────────────────────────────────────────────

/** State tax from POST /api/cart/tax: the amount with the state it was worked out for, or why there is none yet. */
function TaxRow({ tax, loading, hasAddress }: { tax: ReturnType<typeof useCartTax>["data"]; loading: boolean; hasAddress: boolean }) {
  let value: string;
  if (!hasAddress) value = SELECT_ADDRESS;
  else if (tax?.state_required) value = "Needs a state";
  else if (tax && !tax.available) value = "Added on processing";
  else if (tax?.total_tax != null) value = `$${tax.total_tax.toFixed(2)}`;
  else value = loading ? "Calculating…" : "—";

  return (
    <div className="flex justify-between gap-3 text-[12.5px]">
      <span className="text-muted-foreground">Tax{tax?.available && tax.state ? ` (${tax.state})` : ""}</span>
      <span className={tax?.total_tax != null && tax.available ? "font-semibold text-foreground" : "text-muted-foreground"}>{value}</span>
    </div>
  );
}

// ─── Checkout Page ────────────────────────────────────────────────────────────

interface ModalState {
  initial?: Address;
  onSave: (addr: Address) => void;
}

export default function CheckoutPage() {
  const { isLoading } = useRequireApproved();
  const { user } = useAuth();
  const { items, subtotal, refreshCart, isLoaded: cartLoaded, allowOutOfStock } = useCart();
  const { data: addresses = [] } = useAddresses();
  const router = useRouter();

  const [billingAddr, setBillingAddr] = useState<Address | null>(null);
  const [shippingAddr, setShippingAddr] = useState<Address | null>(null);
  // Once the addresses arrive, start with the default one (else the first) for billing and shipping, so a buyer
  // with a saved address can order straight away instead of facing a disabled "Place order" until they click it.
  const [autoPicked, setAutoPicked] = useState(false);
  const preferred = addresses.find((addr) => addr.is_default) ?? addresses[0] ?? null;
  if (!autoPicked && preferred) {
    setAutoPicked(true);
    setBillingAddr(preferred);
    setShippingAddr(preferred);
  }
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState | null>(null);
  // One key per visit to checkout: a retried or repeated submit returns the order already placed instead of a second one.
  const [idempotencyKey] = useState(newIdempotencyKey);
  // Tax goes by the account's ERP state, else the state of the address ordered to (shipping, else billing).
  const { data: tax, isFetching: taxLoading } = useCartTax(items, { addressId: shippingAddr?.id ?? billingAddr?.id ?? null });
  const hasState = Boolean(user?.state?.trim() || billingAddr?.state?.trim() || shippingAddr?.state?.trim());
  // No state anywhere: the order API would refuse it (422), so the button stays off until one is added.
  const stateMissing = Boolean(billingAddr && shippingAddr) && (!hasState || tax?.state_required === true);

  function openAddModal(onSave: (addr: Address) => void) {
    setModal({ onSave });
  }

  function openEditModal(addr: Address) {
    setModal({
      initial: addr,
      onSave: (updated) => {
        // Keep selections in sync if this address is currently selected
        if (billingAddr?.id === updated.id) setBillingAddr(updated);
        if (shippingAddr?.id === updated.id) setShippingAddr(updated);
      },
    });
  }

  if (isLoading || !cartLoaded) {
    return (
      <div className="flex items-center justify-center h-60 text-[11px] font-medium text-muted-foreground tracking-widest uppercase">
        Loading…
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!billingAddr || !shippingAddr) {
      setError("Please select a billing and shipping address.");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    // Out of stock is fine when the server takes backorders; otherwise the order API would refuse it.
    if (!allowOutOfStock && items.some((item) => item.in_stock === false)) {
      setError("Some items in your cart are out of stock. Please remove them from your cart first.");
      return;
    }
    if (missingBillingPhone(billingAddr)) {
      setError(BILLING_PHONE_MESSAGE);
      return;
    }
    if (stateMissing) {
      setError(STATE_REQUIRED_MESSAGE);
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      billing_first_name: billingAddr.first_name,
      billing_last_name: billingAddr.last_name,
      billing_company: billingAddr.company,
      billing_address_1: billingAddr.address_1,
      billing_address_2: billingAddr.address_2,
      billing_city: billingAddr.city,
      billing_state: billingAddr.state,
      billing_postcode: billingAddr.postcode,
      billing_country: billingAddr.country,
      billing_email: user?.email ?? "",
      billing_phone: billingAddr.phone ?? "",
      shipping_first_name: shippingAddr.first_name,
      shipping_last_name: shippingAddr.last_name,
      shipping_company: shippingAddr.company,
      shipping_address_1: shippingAddr.address_1,
      shipping_address_2: shippingAddr.address_2,
      shipping_city: shippingAddr.city,
      shipping_state: shippingAddr.state,
      shipping_postcode: shippingAddr.postcode,
      shipping_country: shippingAddr.country,
      customer_note: note || undefined,
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await api.post<{ data: { id: number } }>("/orders", payload, { headers: { "Idempotency-Key": idempotencyKey } });
      // The server removes the ordered products from the account cart; re-read it so every device agrees.
      void refreshCart();
      router.push(`/orders/${res.data.data.id}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: Parameters<typeof orderErrorMessage>[0] };
      setError(orderErrorMessage(axiosErr?.response));
      // Stock or price changed since the cart was loaded: show the quantities the server allows now.
      if (axiosErr?.response?.status === 422) void refreshCart();
      setSubmitting(false);
    }
  };

  const TH = "px-3 py-2 text-[10px] font-medium tracking-[0.08em] uppercase text-muted-foreground border-b border-border text-left bg-muted/60";
  const TD = "px-3 py-2.5 text-[12.5px] text-foreground border-b border-border align-middle";

  return (
    <div className="bg-cs-bg pb-6 md:pb-20">
      {/* Page header */}
      <div className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <h1 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold text-cs-navy tracking-tight leading-tight">
            Checkout
          </h1>
          <div className="max-w-full overflow-x-auto"><StepIndicator step={2} /></div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] flex-col items-stretch gap-4 px-4 py-4 sm:gap-6 sm:px-8 sm:py-6 lg:flex-row lg:items-start">
        {/* Left — form sections */}
        <div className="flex-1 min-w-0 space-y-4 sm:space-y-8">
          {/* Billing address */}
          <section className="rounded-[1rem] border border-cs-border bg-white p-4 shadow-xs sm:p-6">
            <AddressSelector
              title="Billing address"
              addresses={addresses}
              selected={billingAddr}
              onSelect={setBillingAddr}
              onAdd={() => openAddModal(setBillingAddr)}
              onEdit={openEditModal}
            />
          </section>

          {/* Shipping address */}
          <section className="rounded-[1rem] border border-cs-border bg-white p-4 shadow-xs sm:p-6">
            <AddressSelector
              title="Shipping address"
              addresses={addresses}
              selected={shippingAddr}
              onSelect={setShippingAddr}
              onAdd={() => openAddModal(setShippingAddr)}
              onEdit={openEditModal}
            />
            {billingAddr && shippingAddr?.id !== billingAddr?.id && (
              <button
                onClick={() => setShippingAddr(billingAddr)}
                className="mt-3 text-[13px] font-bold text-cs-red hover:text-cs-red-hover transition-colors"
              >
                Use same as billing
              </button>
            )}
          </section>

          {/* Order note */}
          <section className="rounded-[1rem] border border-cs-border bg-white p-4 shadow-xs sm:p-6">
            <div className="text-[16px] font-extrabold tracking-tight text-cs-navy border-b border-border pb-2 mb-3">
              Order note
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Customer note / P.O. reference (optional)"
              rows={3}
              className="w-full resize-none rounded-[1rem] border border-input bg-background px-4 py-2 text-[12.5px] text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
            />
          </section>

          {/* Order review */}
          <section className="rounded-[1rem] border border-cs-border bg-white p-4 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-2 mb-3">
              <span className="text-[16px] font-extrabold tracking-tight text-cs-navy">
                Order review · {items.length} line{items.length !== 1 ? "s" : ""}
              </span>
              <Link
                href="/cart"
                className="inline-flex min-h-6 shrink-0 items-center whitespace-nowrap text-[13px] font-bold text-cs-red hover:text-cs-red-hover transition-colors"
              >
                ← Edit in cart
              </Link>
            </div>
            {/* Phones: one line per product (name, then quantity × price and the line total). */}
            <ul className="divide-y divide-cs-border sm:hidden">
              {items.map((item) => (
                <li key={item.product_id} className="flex items-start justify-between gap-3 py-3 first:pt-1">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold leading-snug text-foreground">{item.name}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {item.sku} · {item.quantity} × ${item.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="shrink-0 text-[13px] font-extrabold text-cs-navy">${(item.price * item.quantity).toFixed(2)}</div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto sm:block">
            <table className="w-full sm:min-w-[560px]">
              <thead>
                <tr>
                  <th className={TH}>Product</th>
                  <th className={`${TH} text-right w-16`}>Qty</th>
                  <th className={`${TH} text-right w-24`}>Unit price</th>
                  <th className={`${TH} text-right w-24`}>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.product_id}>
                    <td className={TD}>
                      <div className="text-foreground">{item.name}</div>
                      <div className="text-[10.5px] text-muted-foreground">{item.sku}</div>
                    </td>
                    <td className={`${TD} text-right`}>{item.quantity}</td>
                    <td className={`${TD} text-right`}>${item.price.toFixed(2)}</td>
                    <td className={`${TD} text-right font-extrabold text-cs-navy`}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        </div>

        {/* Right — summary */}
        <div className="w-full shrink-0 rounded-[1rem] border border-cs-border bg-white shadow-xs lg:w-[300px]">
          <div className="px-5 py-4 border-b border-border">
            <span className="text-[16px] font-extrabold tracking-tight text-cs-navy">
              Order summary
            </span>
          </div>

          <div className="px-5 py-4 space-y-3">
            <div className="flex justify-between text-[12.5px]">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <ShippingRow hasAddress={Boolean(billingAddr && shippingAddr)} />
            <TaxRow tax={tax} loading={taxLoading} hasAddress={Boolean(billingAddr && shippingAddr)} />
            {billingAddr && shippingAddr && (
              <p className="text-[11px] leading-snug text-muted-foreground">Shipping for {shippingAddr.city}{shippingAddr.state ? `, ${shippingAddr.state}` : ""} is confirmed when your order is processed.</p>
            )}
            <div className="border-t border-border pt-3 flex justify-between text-[13.5px]">
              <span className="text-cs-navy font-extrabold text-[15px]">Total</span>
              <span className="text-cs-red font-extrabold text-[18px]">${(tax?.available && tax.total != null ? tax.total : subtotal).toFixed(2)}</span>
            </div>
            {tax && !tax.available && <p className="text-[11px] leading-snug text-muted-foreground">{tax.message || "Tax could not be calculated right now; it is added when your order is processed."}</p>}
          </div>

          <div className="px-5 pb-5">
            {error && (
              <p className="mb-3 text-[11px] text-destructive leading-snug">{error}</p>
            )}
            {!error && stateMissing && (
              <p className="mb-3 rounded-[0.75rem] border border-destructive/30 bg-destructive/5 px-3 py-2 text-[11.5px] leading-snug text-foreground">
                {tax?.message || STATE_REQUIRED_MESSAGE}
              </p>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={submitting || !billingAddr || !shippingAddr || items.length === 0 || stateMissing}
              className="w-full rounded-full bg-primary px-5 py-3 text-[14px] font-bold text-white shadow-xs hover:bg-cs-red-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? "Placing order…" : "Place order →"}
            </button>

            <Link
              href="/cart"
              className="block mt-3 py-2 lg:py-0 text-center text-[13px] font-bold text-cs-navy hover:text-cs-red transition-colors"
            >
              ← Back to cart
            </Link>
          </div>
        </div>
      </div>

      {/* Phones: total and "Place order" stay in reach at the bottom of the screen (same checks as the summary). */}
      <div aria-hidden="true" className="h-16 sm:hidden" />
      <div style={{ bottom: "var(--tabbar-height, 0px)" }} className="fixed inset-x-0 z-30 border-t border-cs-border bg-white/95 px-4 py-2.5 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] backdrop-blur-md sm:hidden">
        {(error || stateMissing || !billingAddr || !shippingAddr) && (
          <p className={`mb-1.5 text-[11px] leading-snug ${error || stateMissing ? "text-destructive" : "text-muted-foreground"}`}>
            {error || (stateMissing ? tax?.message || STATE_REQUIRED_MESSAGE : "Choose a billing and shipping address to place the order.")}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <div className="text-[11px] text-muted-foreground">Total</div>
            <div className="text-[18px] font-extrabold text-cs-red">${(tax?.available && tax.total != null ? tax.total : subtotal).toFixed(2)}</div>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={submitting || !billingAddr || !shippingAddr || items.length === 0 || stateMissing}
            className="rounded-full bg-primary px-6 py-3 text-[14px] font-bold text-white shadow-xs transition-colors hover:bg-cs-red-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? "Placing order…" : "Place order →"}
          </button>
        </div>
      </div>

      {/* Address modal — single instance, prevents simultaneous edits */}
      {modal && (
        <AddressModal
          key={modal.initial?.id ?? "new"}
          initial={modal.initial}
          onSave={(addr) => {
            modal.onSave(addr);
            setModal(null);
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
