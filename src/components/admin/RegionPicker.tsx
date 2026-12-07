"use client";

import { useFieldError } from "./AdminForm";

export function RegionPicker({ regions, selected }: { regions: string[]; selected: string[] }) {
  const error = useFieldError("regions");
  return (
    <fieldset className="mb-4">
      <legend className="label">
        Regions in this zone <span className="text-harvest">*</span>
      </legend>
      <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
        {regions.map((r) => (
          <label key={r} className="flex cursor-pointer items-center gap-2 text-[0.95rem]">
            <input type="checkbox" name="regions" value={r} defaultChecked={selected.includes(r)} className="size-4 accent-leaf" />
            {r}
          </label>
        ))}
      </div>
      {error && <p className="hint font-semibold text-harvest-600">{error}</p>}
    </fieldset>
  );
}
