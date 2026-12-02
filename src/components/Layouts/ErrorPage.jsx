import React from "react";
import { Link } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlineExclamationCircle } from "react-icons/hi2";

const ErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 shadow-sm">
        <HiOutlineExclamationCircle className="w-11 h-11" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm sm:text-base text-slate-500 max-w-md">
        The clinical record or dashboard route you requested doesn&apos;t exist or
        may have been moved.
      </p>
      <Link to="/" className="mt-6 hms-btn-dark">
        <HiOutlineArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
};

export default ErrorPage;
