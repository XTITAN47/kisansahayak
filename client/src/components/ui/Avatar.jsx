import { useState } from "react";
import { initials } from "../../utils/format";

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-xl",
  xl: "h-24 w-24 text-3xl",
};

/** Google profile photo when available, otherwise coloured initials. */
const Avatar = ({ user, size = "md", className = "" }) => {
  const [broken, setBroken] = useState(false);
  const classes = `${SIZES[size]} shrink-0 rounded-full ${className}`;

  if (user?.avatar && !broken) {
    return (
      <img
        src={user.avatar}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`${classes} object-cover ring-2 ring-white dark:ring-gray-900`}
      />
    );
  }

  return (
    <span
      className={`${classes} inline-flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600 font-bold text-white`}
      aria-hidden="true"
    >
      {initials(user?.name)}
    </span>
  );
};

export default Avatar;
