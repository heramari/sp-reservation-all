export default function Avatar({ request, small = false }) {
  const className =
    "shrink-0 rounded-full object-cover " +
    (small ? "h-[30px] w-[30px]" : "h-[38px] w-[38px]");

  return request.profilePicture ? (
    <img className={className} src={request.profilePicture} alt="" />
  ) : (
    <div className={className + " bg-[#d9d9d9]"} aria-hidden="true" />
  );
}