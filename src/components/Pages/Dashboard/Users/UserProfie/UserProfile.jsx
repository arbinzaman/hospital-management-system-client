import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { FaCamera, FaKey, FaEnvelope, FaPhoneAlt, FaIdBadge } from "react-icons/fa";
import useUserData from "../../../../Hooks/useUserData";
import Spinner from "../../../../Shared/Spinner";
import Avatar from "../../../../Shared/Avatar";
import PageHeader from "../../../../Shared/PageHeader";
import StatusBadge from "../../../../Shared/StatusBadge";
import { apiFetch } from "../../../../../services/api";

const UserProfile = () => {
  const { user, role, loading, refreshUser } = useUserData();

  const handleImageChange = (e) => {
    const image = e.target.files?.[0];
    if (!image) return;
    const previewUrl = URL.createObjectURL(image);

    Swal.fire({
      title: "Update Profile Picture?",
      imageUrl: previewUrl,
      imageWidth: 160,
      imageHeight: 160,
      imageAlt: image.name,
      showCancelButton: true,
      confirmButtonColor: "#00CC99",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Upload Picture",
    }).then(async (result) => {
      URL.revokeObjectURL(previewUrl);
      if (!result.isConfirmed) return;

      Swal.fire({
        title: "Uploading Image...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const formData = new FormData();
      formData.append("image", image, image.name);

      try {
        const res = await apiFetch("/user/upload-picture", {
          method: "POST",
          body: formData,
        });
        Swal.close();
        if (res.status === "success") {
          toast.success(res.message);
          await refreshUser();
        } else {
          toast.error(res.error || "Upload failed");
        }
      } catch (err) {
        Swal.close();
        toast.error(err.message || "Upload failed");
      }
    });
  };

  if (loading) return <Spinner label="Loading profile..." />;

  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="My Profile"
        subtitle="Manage your account details, avatar, and security credentials"
        actions={
          <Link to="/user/updatepassword" className="hms-btn-outline text-xs">
            <FaKey className="w-3.5 h-3.5" />
            Change Password
          </Link>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-tahiti-darkGreen via-emerald-900 to-teal-800" />
        <div className="px-6 pb-8 -mt-14 flex flex-col sm:flex-row sm:items-end gap-5">
          <div className="relative w-fit">
            <Avatar src={user?.imageURL} name={fullName} size="xl" className="ring-4 ring-white shadow-lg" />
            <label
              htmlFor="profile-avatar-upload"
              title="Change Profile Picture"
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-md cursor-pointer transition ring-2 ring-white"
            >
              <FaCamera className="w-4 h-4" />
              <input
                type="file"
                id="profile-avatar-upload"
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
            </label>
          </div>

          <div className="flex-1 pt-2 sm:pb-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-2xl font-extrabold text-slate-900">
                {fullName || "Staff Member"}
              </h2>
              <StatusBadge variant="success" dot>
                <span className="capitalize">{role}</span>
              </StatusBadge>
            </div>
            {user?.specialty && (
              <p className="text-sm text-slate-500 mt-0.5">{user.specialty}</p>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 pt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 text-sm">
          <div className="p-4 rounded-xl bg-slate-50 space-y-1">
            <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <FaEnvelope className="text-emerald-600" /> Email
            </p>
            <p className="font-semibold text-slate-800 break-all">{user?.email}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 space-y-1">
            <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <FaPhoneAlt className="text-emerald-600" /> Phone
            </p>
            <p className="font-semibold text-slate-800">{user?.phone || "N/A"}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 space-y-1">
            <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <FaIdBadge className="text-emerald-600" /> Staff Serial
            </p>
            <p className="font-mono font-semibold text-slate-800">
              {user?.serialId || "N/A"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
