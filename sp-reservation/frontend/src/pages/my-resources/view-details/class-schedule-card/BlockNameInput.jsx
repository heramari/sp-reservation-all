import { useEffect, useRef, useState } from "react";

export default function BlockNameInput({ initial, onCommit }) {
  const [value, setValue] = useState(initial);
  const inputRef = useRef(null);
  const finished = useRef(false);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    mountedAt.current = Date.now();
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const finish = (name) => {
    if (finished.current) return;
    finished.current = true;
    onCommit(name);
  };

  const handleBlur = () => {
    if (Date.now() - mountedAt.current < 150) {
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    finish(value);
  };

  const stop = (event) => event.stopPropagation();

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      maxLength={30}
      placeholder="e.g. AGRI 101"
      aria-label="Course name for this block"
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          event.preventDefault();
          finish(value);
        }
        if (event.key === "Escape") {
          event.preventDefault();
          finish("");
        }
      }}
      onKeyUp={stop}
      onBlur={handleBlur}
      onPointerDown={stop}
      onMouseDown={stop}
      onClick={stop}
      className="w-full max-w-37.5 rounded-md border-0 bg-white px-2 py-0.5 text-center text-[12px] font-bold text-[#13231c] shadow-[0_1px_4px_rgba(0,0,0,0.25)] outline-2 outline-[#f5a800] placeholder:font-medium placeholder:text-[#9aa8a1]"
    />
  );
}