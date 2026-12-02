import React from "react";

const Avatar = ({ src, name = "", size = "md", className = "" }) => {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

  const sizeMap = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
    xl: "w-28 h-28 sm:w-32 sm:h-32 text-3xl",
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeMap[size] || sizeMap.md} rounded-full object-cover ring-2 ring-emerald-400/40 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md} rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-white font-bold flex items-center justify-center ring-2 ring-emerald-300/30 shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
