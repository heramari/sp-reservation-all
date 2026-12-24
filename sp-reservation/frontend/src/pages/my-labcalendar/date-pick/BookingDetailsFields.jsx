// // BookingDetailsFields.jsx
// import { useState } from "react";
// import { FOCUS_RING, SELECT, SELECT_ARROW } from "../Styles";
// import {
//   LAB_ACTIVITIES,
//   OTHER_ACTIVITY_VALUE,
//   getAvailableEquipment,
//   clampQuantity,
// } from "./Utils";

// export { LAB_ACTIVITIES };

// export function ActivityAndRoomFields({
//   activity,
//   onActivityChange,
//   activityOptions = LAB_ACTIVITIES,
//   roomId,
//   onRoomChange,
//   roomOptions = [],
// }) {
//   const options =
//     Array.isArray(activityOptions) && activityOptions.length > 0
//       ? activityOptions
//       : LAB_ACTIVITIES;

//   const isPreset = options.includes(activity);
//   const [customActivity, setCustomActivity] = useState(
//     !isPreset && activity !== OTHER_ACTIVITY_VALUE ? activity : ""
//   );
//   const showOtherInput =
//     activity === OTHER_ACTIVITY_VALUE || (!isPreset && Boolean(activity));

//   const selectValue = showOtherInput ? OTHER_ACTIVITY_VALUE : activity;

//   const handleSelectChange = (e) => {
//     const val = e.target.value;
//     if (val === OTHER_ACTIVITY_VALUE) {
//       onActivityChange(
//         customActivity.trim() ? customActivity : OTHER_ACTIVITY_VALUE
//       );
//     } else {
//       onActivityChange(val);
//     }
//   };

//   const handleCustomChange = (e) => {
//     const val = e.target.value;
//     setCustomActivity(val);
//     onActivityChange(val || OTHER_ACTIVITY_VALUE);
//   };

//   return (
//     <div className="mb-4 flex flex-col gap-3">
//       <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
//         <div className="flex flex-col gap-1.5">
//           <label
//             htmlFor="lab-activity"
//             className="text-[12px] font-semibold text-[#1f2937]"
//           >
//             Lab Activity
//           </label>
//           <select
//             id="lab-activity"
//             className={`${SELECT} w-full py-2.5 text-[13px]`}
//             style={SELECT_ARROW}
//             value={selectValue}
//             onChange={handleSelectChange}
//           >
//             {options.map((act) => (
//               <option key={act} value={act}>
//                 {act}
//               </option>
//             ))}
//             {!options.includes(OTHER_ACTIVITY_VALUE) && (
//               <option value={OTHER_ACTIVITY_VALUE}>Other</option>
//             )}
//           </select>
//         </div>

//         <div className="flex flex-col gap-1.5">
//           <label
//             htmlFor="booking-room"
//             className="text-[12px] font-semibold text-[#1f2937]"
//           >
//             Room
//           </label>
//           <select
//             id="booking-room"
//             className={`${SELECT} w-full py-2.5 text-[13px]`}
//             style={SELECT_ARROW}
//             value={roomId}
//             onChange={(e) => onRoomChange(e.target.value)}
//           >
//             {roomOptions.map((r) => (
//               <option key={r.roomId} value={r.roomId}>
//                 {r.roomName}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {showOtherInput && (
//         <div className="flex flex-col gap-1.5">
//           <label
//             htmlFor="custom-lab-activity"
//             className="text-[12px] font-semibold text-[#1f2937]"
//           >
//             Specify Lab Activity
//           </label>
//           <input
//             id="custom-lab-activity"
//             type="text"
//             autoFocus
//             value={customActivity}
//             onChange={handleCustomChange}
//             placeholder="e.g., RNA Extraction, Sample Prep..."
//             className={
//               "box-border w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2.5 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] " +
//               FOCUS_RING
//             }
//           />
//         </div>
//       )}
//     </div>
//   );
// }

// export function EquipmentFields({
//   selectedEquipment,
//   onAddEquipment,
//   onUpdateQuantity,
//   onRemoveEquipment,
//   equipmentOptions = [],
// }) {
//   const [pickerId, setPickerId] = useState("");
//   const availableToAdd = getAvailableEquipment(equipmentOptions, selectedEquipment);

//   const handleSelect = (e) => {
//     const id = e.target.value;
//     if (!id) return;
//     const item = equipmentOptions.find((eq) => eq.equipmentId === id);
//     if (item) onAddEquipment(item);
//     setPickerId("");
//   };

//   return (
//     <div className="mb-6 flex flex-col gap-2">
//       <label
//         htmlFor="booking-equipment"
//         className="text-[12px] font-semibold text-[#1f2937]"
//       >
//         Equipment (Optional)
//       </label>

//       <select
//         id="booking-equipment"
//         className={`${SELECT} w-full py-2.5 text-[13px]`}
//         style={SELECT_ARROW}
//         value={pickerId}
//         onChange={handleSelect}
//       >
//         <option value="">
//           {availableToAdd.length > 0
//             ? "Select equipment to reserve..."
//             : "No more available equipment"}
//         </option>
//         {availableToAdd.map((eq) => (
//           <option key={eq.equipmentId} value={eq.equipmentId}>
//             {eq.equipmentName}
//           </option>
//         ))}
//       </select>

//       {selectedEquipment.length > 0 && (
//         <ul className="m-0 mt-1 flex list-none flex-col gap-2 p-0">
//           {selectedEquipment.map((item) => (
//             <li
//               key={item.equipmentId}
//               className="flex items-center justify-between rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3 py-2 text-[12px]"
//             >
//               <span className="font-medium text-[#1f2937]">
//                 {item.equipmentName}
//               </span>

//               <div className="flex items-center gap-2">
//                 <label className="text-[11px] text-[#6b7280]">
//                   Qty:
//                   <input
//                     type="number"
//                     min={1}
//                     max={item.totalQuantity}
//                     value={item.quantity}
//                     onChange={(e) =>
//                       onUpdateQuantity(
//                         item.equipmentId,
//                         clampQuantity(e.target.value, item.totalQuantity)
//                       )
//                     }
//                     className={
//                       "ml-1.5 w-14 rounded-md border border-[#e5e7eb] bg-white px-2 py-1 text-center text-[12px] " +
//                       FOCUS_RING
//                     }
//                   />
//                 </label>

//                 <button
//                   type="button"
//                   onClick={() => onRemoveEquipment(item.equipmentId)}
//                   className={
//                     "cursor-pointer border-0 bg-transparent px-1.5 py-0.5 text-[11px] font-semibold text-[#d40000] hover:underline " +
//                     FOCUS_RING
//                   }
//                   aria-label={`Remove ${item.equipmentName}`}
//                 >
//                   Remove
//                 </button>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }

// export function PurposeField({ purpose, onPurposeChange }) {
//   return (
//     <div className="mb-2 flex flex-col gap-1.5">
//       <label
//         htmlFor="booking-purpose"
//         className="text-[12px] font-semibold text-[#1f2937]"
//       >
//         Purpose
//       </label>
//       <textarea
//         id="booking-purpose"
//         rows={4}
//         value={purpose}
//         onChange={(e) => onPurposeChange(e.target.value)}
//         placeholder="Optional details. Please specify if time extension is needed."
//         className={
//           "box-border w-full resize-y rounded-lg border border-[#e5e7eb] bg-white p-3 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] " +
//           FOCUS_RING
//         }
//       />
//     </div>
//   );
// }