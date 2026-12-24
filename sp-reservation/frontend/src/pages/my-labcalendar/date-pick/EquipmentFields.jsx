// EquipmentFields.jsx
import { useState } from "react";
import { FOCUS_RING, SELECT, SELECT_ARROW } from "../Styles";
import { getAvailableEquipment, clampQuantity } from "./Utils";

export default function EquipmentFields({
  selectedEquipment,
  onAddEquipment,
  onUpdateQuantity,
  onRemoveEquipment,
  equipmentOptions = [],
}) {
  const [pickerId, setPickerId] = useState("");
  const availableToAdd = getAvailableEquipment(equipmentOptions, selectedEquipment);

  const handleSelect = (e) => {
    const id = e.target.value;
    if (!id) return;
    const item = equipmentOptions.find((eq) => eq.equipmentId === id);
    if (item) onAddEquipment(item);
    setPickerId("");
  };

  return (
    <div className="mb-6 flex flex-col gap-2">
      <label
        htmlFor="booking-equipment"
        className="text-[12px] font-semibold text-[#1f2937]"
      >
        Equipment (Optional)
      </label>

      <select
        id="booking-equipment"
        className={`${SELECT} w-full py-2.5 text-[13px]`}
        style={SELECT_ARROW}
        value={pickerId}
        onChange={handleSelect}
      >
        <option value="">
          {availableToAdd.length > 0
            ? "Select equipment to reserve..."
            : "No more available equipment"}
        </option>
        {availableToAdd.map((eq) => (
          <option key={eq.equipmentId} value={eq.equipmentId}>
            {eq.equipmentName}
          </option>
        ))}
      </select>

      {selectedEquipment.length > 0 && (
        <ul className="m-0 mt-1 flex list-none flex-col gap-2 p-0">
          {selectedEquipment.map((item) => (
            <li
              key={item.equipmentId}
              className="flex items-center justify-between rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3 py-2 text-[12px]"
            >
              <span className="font-medium text-[#1f2937]">
                {item.equipmentName}
              </span>

              <div className="flex items-center gap-2">
                <label className="text-[11px] text-[#6b7280]">
                  Qty:
                  <input
                    type="number"
                    min={1}
                    max={item.totalQuantity}
                    value={item.quantity}
                    onChange={(e) =>
                      onUpdateQuantity(
                        item.equipmentId,
                        clampQuantity(e.target.value, item.totalQuantity)
                      )
                    }
                    className={
                      "ml-1.5 w-14 rounded-md border border-[#e5e7eb] bg-white px-2 py-1 text-center text-[12px] " +
                      FOCUS_RING
                    }
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onRemoveEquipment(item.equipmentId)}
                  aria-label={`Remove ${item.equipmentName}`}
                  title={`Remove ${item.equipmentName}`}
                  className={
                    "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[16px] font-bold leading-none text-[#6b7280] transition-colors hover:bg-red-50 hover:text-[#dc2626] " +
                    FOCUS_RING
                  }
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}