import React from "react";
import { NavLink } from "react-router-dom";
import Avatar from "../../../../Shared/Avatar";

const Profile = ({ userInfo }) => {
  const fullName = `${userInfo?.firstName || ""} ${userInfo?.lastName || ""}`.trim() || "Staff Member";

  return (
    <NavLink
      to="/user/profile"
      className={({ isActive }) =>
        `flex items-center gap-3 p-2.5 rounded-xl transition ${
          isActive
            ? "bg-emerald-500/20 ring-1 ring-emerald-400/40"
            : "hover:bg-white/10"
        }`
      }
    >
      <Avatar src={userInfo?.imageURL} name={fullName} size="md" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-white truncate">{fullName}</p>
        <p className="text-xs text-emerald-300/90 capitalize truncate">
          {userInfo?.role || "Staff"}
        </p>
      </div>
    </NavLink>
  );
};

export default Profile;
