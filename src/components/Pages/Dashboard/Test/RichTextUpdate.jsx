import React, { useEffect, useState } from "react";
import { AiOutlineFileImage } from "react-icons/ai";
import { FaSave } from "react-icons/fa";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { apiFetch } from "../../../../services/api";

const MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

const FORMATS = [
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "list",
  "bullet",
];

const RichTextUpdate = ({ id, initialTest, leftAction = null }) => {
  const [content, setContent] = useState(initialTest?.remarks || "");
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(initialTest?.image_url || "");
  const navigate = useNavigate();

  useEffect(() => {
    if (initialTest) {
      setContent(initialTest.remarks || "");
      setImageUrl(initialTest.image_url || "");
      return;
    }
    let active = true;
    apiFetch(`/test/${id}`).then((result) => {
      if (active && result?.status === "success" && result?.data) {
        setContent(result.data.remarks || "");
        setImageUrl(result.data.image_url || "");
      }
    });
    return () => {
      active = false;
    };
  }, [id, initialTest]);

  const selectFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setImageUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    Swal.fire({
      title: "Saving Diagnostic Report...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const formData = new FormData();
    if (image) formData.append("image", image, image.name);
    formData.append("remarks", content);

    try {
      const result = await apiFetch(`/test/upload-image/${id}`, {
        method: "POST",
        body: formData,
      });
      Swal.close();
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/testDetails/${id}`);
      } else {
        toast.error(result.error || "Failed to update report.");
      }
    } catch (err) {
      Swal.close();
      toast.error(err.message || "Failed to update report.");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="hms-label">Clinical Findings & Impression</label>
        <ReactQuill
          value={content}
          onChange={setContent}
          modules={MODULES}
          formats={FORMATS}
          placeholder="Write diagnostic observations, measurements, and clinical impression..."
        />
      </div>

      <div>
        <label className="hms-label">Diagnostic Scan / Image (Optional)</label>
        {imageUrl ? (
          <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 inline-flex flex-col gap-2 max-w-xs">
            <img
              className="w-full rounded-lg object-cover max-h-48"
              src={imageUrl}
              alt="Scan preview"
            />
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setImageUrl("");
              }}
              className="text-xs font-semibold text-rose-600 hover:underline self-end"
            >
              Remove Image
            </button>
          </div>
        ) : (
          <label
            htmlFor="rich-image-upload"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer transition"
          >
            <AiOutlineFileImage className="text-xl text-emerald-600" />
            <span>Attach Radiology / Ultrasound Image</span>
            <input
              id="rich-image-upload"
              type="file"
              onChange={selectFile}
              className="hidden"
              accept="image/*"
            />
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <div>{leftAction}</div>
        <button type="button" onClick={handleSubmit} className="hms-btn-primary">
          <FaSave className="w-4 h-4" />
          Save & Publish Report
        </button>
      </div>
    </div>
  );
};

export default RichTextUpdate;
