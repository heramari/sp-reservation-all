// The base banner (like a Google Classroom class banner).
// It handles the shape, colors, and title/subtitle text.
// Each page's own header (LabCalendarHeader, EquipmentHeader, ...)
// passes in its own `artwork`, the decoration on the right side.
//
// `image` is optional: use a photo instead of artwork
// (put it in /public and pass "/name.jpg").
export default function PageHeader({ title, subtitle, artwork, image }) {
  return (
    <div
      className={
        // Text sits at the bottom-left, like Classroom
        "relative mb-4 box-border flex min-h-35 items-end overflow-hidden rounded-xl bg-[#0b6b36] px-7 py-5.5 " +
        // The page headers' artwork still carries the class "page-banner__pattern".
        // It is only a hook now: any element whose class contains "pattern" is pinned
        // to the right side, out of the text's way.
        "**:[[class*=pattern]]:absolute **:[[class*=pattern]]:top-0 **:[[class*=pattern]]:right-0 **:[[class*=pattern]]:h-full **:[[class*=pattern]]:w-[70%]" +
        // Photo banner: dark wash on top so the white text stays readable
        (image
          ? " bg-cover bg-center before:absolute before:inset-0 before:bg-[rgba(0,0,0,0.4)] before:content-['']"
          : "")
      }
      style={image ? { backgroundImage: `url(${image})` } : undefined}
    >
      {!image && artwork}

      {/* relative: sits above the pattern / dark wash */}
      <div className="relative">
        <h2 className="m-0 text-[30px] leading-[1.15] font-bold tracking-[-0.01em] text-white">{title}</h2>
        {subtitle && <p className="mt-1.5 text-[13px] text-[#d6f1df]">{subtitle}</p>}
      </div>
    </div>
  );
}
