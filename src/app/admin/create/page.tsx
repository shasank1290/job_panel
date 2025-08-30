"use client";

import { useState, FormEvent, useRef } from "react";
import { IoMdBusiness } from "react-icons/io";
import { MdTitle, MdLink, MdChecklist } from "react-icons/md";
import { FaMapMarkerAlt, FaBriefcase, FaMoneyBill, FaClock } from "react-icons/fa";
import toast from "react-hot-toast";

export default function CreateJob() {
  const [form, setForm] = useState({
    companyLogo: "",
    title: "",
    companyName: "",   // ✅ replaced description → companyName
    location: "",
    level: "Entry",
    timing: "Full-time", // ✅ new field
    pay: "",
    applyUrl: "",
    requirements: "",
  });
  const [notDisclosed, setNotDisclosed] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setUploading(false);

    if (res.ok) {
      setForm({ ...form, companyLogo: data.url });
    } else {
      toast.error("Upload failed: " + data.error);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.location || !form.companyName) {
      toast.error("Title, Company Name, and Location are required!");
      return;
    }

    const finalForm = {
      ...form,
      pay: notDisclosed ? "Not disclosed" : form.pay,
    };

    const loadingToast = toast.loading("Saving job...");

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalForm),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to create job", { id: loadingToast });
        return;
      }

      toast.success("✅ Job created successfully!", { id: loadingToast });

      setForm({
        companyLogo: "",
        title: "",
        companyName: "",
        location: "",
        level: "Entry",
        timing: "Full-time",
        pay: "",
        applyUrl: "",
        requirements: "",
      });
      setNotDisclosed(true);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!", { id: loadingToast });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 bg-white p-6 w-[70%] max-w-3xl rounded-2xl font-sans shadow-2xl border border-gray-200"
      >
        <h1 className="text-3xl font-extrabold text-gray-900 text-center">Create Job</h1>
        <p className="text-gray-500 text-center mb-2">Fill in job details below</p>

       {/* Company Logo */}
<div className="flex flex-col">
  <label className="text-gray-800 font-semibold mb-1">Company Logo</label>
  <div
    className="flex flex-col items-center justify-center border border-dashed border-gray-400 rounded-lg px-3 py-6 bg-gray-50 shadow-sm cursor-pointer text-center"
    onClick={() => fileInputRef.current?.click()}
    onPaste={async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (!file) return;

          setUploading(true);
          const formData = new FormData();
          formData.append("file", file);

          try {
            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();
            setUploading(false);

            if (res.ok) {
              setForm((prev) => ({ ...prev, companyLogo: data.url }));
              toast.success("📋 Image pasted & uploaded successfully!");
            } else {
              toast.error("Upload failed: " + data.error);
            }
          } catch (err) {
            setUploading(false);
            toast.error("Upload failed");
          }
        }
      }
    }}
  >
    {form.companyLogo ? (
      <img
        src={form.companyLogo}
        alt="Company Logo Preview"
        className="w-20 h-20 object-contain border rounded-md"
      />
    ) : (
      <p className="text-gray-500">
        Click to upload or <span className="font-semibold">paste (Ctrl+V / ⌘+V)</span>
      </p>
    )}
  </div>

  <input
    ref={fileInputRef}
    type="file"
    accept="image/*"
    className="hidden"
    onChange={handleFileUpload}
  />

  {uploading && <p className="text-sm text-blue-500 mt-1">Uploading...</p>}
</div>

        {/* Job Title */}
        <div className="flex flex-col">
          <label className="text-gray-800 font-semibold mb-1">Job Title</label>
          <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
            <MdTitle className="text-gray-500" />
            <input
              name="title"
              placeholder="Enter job title"
              value={form.title}
              onChange={handleChange}
              className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
            />
          </div>
        </div>

        {/* Company Name (replaces description) */}
        <div className="flex flex-col">
          <label className="text-gray-800 font-semibold mb-1">Company Name</label>
          <div className="flex items-start border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 shadow-sm">
            <IoMdBusiness className="text-gray-500 mt-1" />
            <input
              name="companyName"
              placeholder="Enter company name"
              value={form.companyName}
              onChange={handleChange}
              className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
            />
          </div>
        </div>

        {/* Job Requirements */}
        <div className="flex flex-col">
          <label className="text-gray-800 font-semibold mb-1">Job Requirements</label>
          <div className="flex items-start border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 shadow-sm">
            <MdChecklist className="text-gray-500 mt-1" />
            <textarea
              name="requirements"
              placeholder="Enter job requirements (comma separated or paragraph)"
              value={form.requirements}
              onChange={handleChange}
              rows={3}
              className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800 resize-none"
            />
          </div>
        </div>

        {/* Location, Level, Timing */}
        <div className="grid grid-cols-3 gap-4">
          {/* Location */}
          <div className="flex flex-col">
            <label className="text-gray-800 font-semibold mb-1">Location</label>
            <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
              <FaMapMarkerAlt className="text-gray-500" />
              <input
                name="location"
                placeholder="Enter job location"
                value={form.location}
                onChange={handleChange}
                className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
              />
            </div>
          </div>

          {/* Level */}
          <div className="flex flex-col">
            <label className="text-gray-800 font-semibold mb-1">Level</label>
            <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
              <FaBriefcase className="text-gray-500" />
              <select
                name="level"
                value={form.level}
                onChange={handleChange}
                className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
              >
                <option>Entry</option>
                <option>Mid</option>
                <option>Senior</option>
              </select>
            </div>
          </div>

          {/* Timing */}
          <div className="flex flex-col">
            <label className="text-gray-800 font-semibold mb-1">Job Timing</label>
            <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
              <FaClock className="text-gray-500" />
              <select
                name="timing"
                value={form.timing}
                onChange={handleChange}
                className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
              </select>
            </div>
          </div>
        </div>

        {/* Pay */}
        <div className="flex flex-col">
          <label className="text-gray-800 font-semibold mb-1">Pay Details</label>
          <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
            <FaMoneyBill className="text-gray-500" />
            <input
              name="pay"
              placeholder="Enter pay details"
              value={notDisclosed ? "Not disclosed" : form.pay}
              onChange={handleChange}
              disabled={notDisclosed}
              className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800 disabled:text-gray-400"
            />
          </div>
          <label className="flex items-center mt-2 gap-2 text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={notDisclosed}
              onChange={(e) => setNotDisclosed(e.target.checked)}
            />
            Pay not disclosed
          </label>
        </div>

        {/* Apply URL */}
        <div className="flex flex-col">
          <label className="text-gray-800 font-semibold mb-1">Apply URL</label>
          <div className="flex items-center h-[45px] border border-gray-300 rounded-lg px-3 bg-gray-50 shadow-sm">
            <MdLink className="text-gray-500" />
            <input
              name="applyUrl"
              placeholder="Enter LinkedIn job URL"
              value={form.applyUrl}
              onChange={handleChange}
              className="ml-2 w-full bg-transparent border-none focus:outline-none text-gray-800"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full h-[45px] mt-3 bg-black hover:bg-neutral-800 text-white text-sm font-semibold rounded-lg shadow-lg"
        >
          Save Job
        </button>
      </form>
    </div>
  );
}
