// ActivityAndRoomFields.jsx
import { useState } from "react";
import { FOCUS_RING, SELECT, SELECT_ARROW } from "../Styles";
import { LAB_ACTIVITIES, OTHER_ACTIVITY_VALUE } from "./Utils";

export default function ActivityAndRoomFields({
  activity,
  onActivityChange,
  activityOptions = LAB_ACTIVITIES,
  roomId,
  onRoomChange,
  roomOptions = [],
}) {
  const options =
    Array.isArray(activityOptions) && activityOptions.length > 0
      ? activityOptions
      : LAB_ACTIVITIES;

  const isPreset = options.includes(activity);
  const [customActivity, setCustomActivity] = useState(
    !isPreset && activity !== OTHER_ACTIVITY_VALUE ? activity : ""
  );
  const showOtherInput =
    activity === OTHER_ACTIVITY_VALUE || (!isPreset && Boolean(activity));

  const selectValue = showOtherInput ? OTHER_ACTIVITY_VALUE : activity;

  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val === OTHER_ACTIVITY_VALUE) {
      onActivityChange(
        customActivity.trim() ? customActivity : OTHER_ACTIVITY_VALUE
      );
    } else {
      onActivityChange(val);
    }
  };

  const handleCustomChange = (e) => {
    const val = e.target.value;
    setCustomActivity(val);
    onActivityChange(val || OTHER_ACTIVITY_VALUE);
  };

  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lab-activity"
            className="text-[12px] font-semibold text-[#1f2937]"
          >
            Lab Activity
          </label>
          <select
            id="lab-activity"
            className={`${SELECT} w-full py-2.5 text-[13px]`}
            style={SELECT_ARROW}
            value={selectValue}
            onChange={handleSelectChange}
          >
            {options.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
            {!options.includes(OTHER_ACTIVITY_VALUE) && (
              <option value={OTHER_ACTIVITY_VALUE}>Other</option>
            )}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="booking-room"
            className="text-[12px] font-semibold text-[#1f2937]"
          >
            Room
          </label>
          <select
            id="booking-room"
            className={`${SELECT} w-full py-2.5 text-[13px]`}
            style={SELECT_ARROW}
            value={roomId}
            onChange={(e) => onRoomChange(e.target.value)}
          >
            {roomOptions.map((r) => (
              <option key={r.roomId} value={r.roomId}>
                {r.roomName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showOtherInput && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="custom-lab-activity"
            className="text-[12px] font-semibold text-[#1f2937]"
          >
            Specify Lab Activity
          </label>
          <input
            id="custom-lab-activity"
            type="text"
            autoFocus
            value={customActivity}
            onChange={handleCustomChange}
            placeholder="e.g., RNA Extraction, Sample Prep..."
            className={
              "box-border w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2.5 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] " +
              FOCUS_RING
            }
          />
        </div>
      )}
    </div>
  );
}