"use client";

import { useContext, useState } from "react";
import { FieldErrors } from "./AdminForm";

type Row = { key: string; id: number | null; label: string; price: string; stock: string; sku: string };

let n = 0;
const blank = (): Row => ({ key: `new-${++n}`, id: null, label: "", price: "", stock: "", sku: "" });

/** Sizes/pack options for a product: label, price in cedis, optional stock count. */
export function VariantsEditor({ initial }: { initial: Omit<Row, "key">[] }) {
  const [rows, setRows] = useState<Row[]>(() => (initial.length ? initial.map((r) => ({ ...r, key: `v-${r.id}` })) : [blank()]));
  const errors = useContext(FieldErrors);
  const update = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const next = [...rs];
      const j = i + d;
      if (j < 0 || j >= next.length) return rs;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <div className="hidden grid-cols-[1.3fr_1fr_0.8fr_1fr_auto] gap-2 px-1 pb-1 text-sm font-bold text-forest sm:grid">
        <span>Size / pack *</span>
        <span>Price (GH₵) *</span>
        <span>Stock</span>
        <span>SKU (optional)</span>
        <span className="w-24" />
      </div>
      <ul className="grid gap-3 sm:gap-2">
        {rows.map((r, i) => (
          <li key={r.key} className="rounded-xl border border-line p-3 sm:border-0 sm:p-0">
            <input type="hidden" name="variant_id" value={r.id ?? ""} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1.3fr_1fr_0.8fr_1fr_auto]">
              <input aria-label="Size or pack" name="variant_label" value={r.label} onChange={(e) => update(r.key, { label: e.target.value })} placeholder="e.g. 250 g" className="input col-span-2 sm:col-span-1" />
              <input aria-label="Price in cedis" name="variant_price" value={r.price} onChange={(e) => update(r.key, { price: e.target.value })} placeholder="25.00" inputMode="decimal" className="input" />
              <input aria-label="Stock" name="variant_stock" value={r.stock} onChange={(e) => update(r.key, { stock: e.target.value.replace(/\D/g, "") })} placeholder="∞" inputMode="numeric" className="input" title="Leave blank if you don’t track stock" />
              <input aria-label="SKU" name="variant_sku" value={r.sku} onChange={(e) => update(r.key, { sku: e.target.value })} className="input col-span-2 sm:col-span-1" />
              <div className="col-span-2 flex items-center gap-1 sm:col-span-1 sm:w-24">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-2 py-1 hover:bg-sand disabled:opacity-30" aria-label="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="rounded px-2 py-1 hover:bg-sand disabled:opacity-30" aria-label="Move down">
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : [blank()]))}
                  className="ml-auto rounded px-2 py-1 text-harvest-600 hover:bg-[#FDECE4]"
                  aria-label={`Remove ${r.label || "this size"}`}
                >
                  ✕
                </button>
              </div>
            </div>
            {errors[`variant_${i}`] && <p className="hint font-semibold text-harvest-600">{errors[`variant_${i}`]}</p>}
          </li>
        ))}
      </ul>
      {errors.variants && <p className="hint font-semibold text-harvest-600">{errors.variants}</p>}
      <button type="button" onClick={() => setRows((rs) => [...rs, blank()])} className="btn-ghost btn-sm mt-3">
        + Add another size
      </button>
      <p className="hint">Leave stock blank if you don’t want to track it. At 0 the size shows as sold out.</p>
    </div>
  );
}
