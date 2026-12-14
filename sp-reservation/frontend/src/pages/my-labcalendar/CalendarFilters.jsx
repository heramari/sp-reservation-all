import { CARD, SELECT, SELECT_ARROW } from "./Styles";

export default function CalendarFilters({
  equipmentOptions,
  roomOptions,
  equipmentFilter,
  onEquipmentChange,
  roomFilter,
  onRoomChange,
}) {
  return (
    <section className={`${CARD} mb-3.5 flex items-center gap-3 px-3.5 py-3`}>
      <span className="text-[12px] text-[#6b7280]">Sort by:</span>

      <select
        className={SELECT}
        style={SELECT_ARROW}
        value={equipmentFilter}
        onChange={(e) => onEquipmentChange(e.target.value)}
        aria-label="Filter by equipment"
      >
        <option value="all">All Equipment</option>
        {equipmentOptions.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <select
        className={SELECT}
        style={SELECT_ARROW}
        value={roomFilter}
        onChange={(e) => onRoomChange(e.target.value)}
        aria-label="Filter by room"
      >
        <option value="all">All Rooms</option>
        {roomOptions.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </section>
  );
}