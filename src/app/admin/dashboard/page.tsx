"use client";
import Image from "next/image";
import useSWR from "swr";
import Link from "next/link";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import { useEffect } from "react";
import { FaMapMarkerAlt, FaBriefcase } from "react-icons/fa";
import { MdAttachMoney } from "react-icons/md";

interface Job {
  _id: string;
  companyLogo?: string;
  title: string;
  companyName?: string;   // ✅ changed from description
  requirements?: string;
  location: string;
  level?: string;
  jobType?: string;       // ✅ new field
  pay?: string;
  applyUrl?: string;
  createdAt?: string;
}

const fetcher = (url: string) =>
  fetch(url).then(async (res) => {
    if (!res.ok) {
      throw new Error("Failed to fetch jobs");
    }
    return res.json();
  });

function timeAgo(dateString?: string) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Posted today";
  if (diff === 1) return "Posted 1 day ago";
  return `Posted ${diff} days ago`;
}

export default function AdminJobs() {
  const { data, error, isLoading, mutate } = useSWR<Job[]>("/api/jobs", fetcher);

  // 🔹 Show toast on loading
  useEffect(() => {
    if (isLoading) {
      toast.loading("Loading jobs...", { id: "jobs-toast" });
    } else {
      toast.dismiss("jobs-toast");
    }
  }, [isLoading]);

  // 🔹 Show toast on error
  useEffect(() => {
    if (error) {
      toast.error("❌ Failed to load jobs", { id: "jobs-error" });
    }
  }, [error]);

  const handleDelete = async (id: string) => {
    const deleteToast = toast.loading("Deleting job...");
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      mutate();
      toast.success("✅ Job deleted successfully!", { id: deleteToast });
    } catch (err) {
      toast.error("❌ Failed to delete job", { id: deleteToast });
    }
  };

  if (!data) return null;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin - Jobs</h1>
        <div>
          <Link
            href="/admin/create"
            className="px-4 py-2 bg-green-600 text-white rounded mr-2"
          >
            + Create Job
          </Link>
          <button
            onClick={() => signOut()}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Job Cards */}
      <div className="grid grid-cols-3 gap-6">
        {data.map((job) => (
          <div
            key={job._id}
            className="p-5 border rounded-xl shadow bg-white flex flex-col gap-3 hover:shadow-lg transition"
          >
            {/* Company Logo */}
            <Link href={`/jobs/${job._id}`}>
              <div className="flex items-center gap-3">
                {job.companyLogo && (
                  <Image
                    src={job.companyLogo}
                    alt="Company Logo"
                    width={50}
                    height={50}
                    className="w-12 h-12 object-contain rounded-md border"
                  />
                )}
                <div>
                  <h2 className="font-semibold text-lg">{job.title}</h2>
                  {/* ✅ Show company name instead of description */}
                  <p className="text-gray-500 text-sm">{job.companyName}</p>
                </div>
              </div>
            </Link>

            {/* Tags */}
            <div className="flex gap-2 flex-wrap">
              {job.level && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border">
                  {job.level}
                </span>
              )}
              {job.jobType && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border flex items-center gap-1">
                  <FaBriefcase /> {job.jobType}
                </span>
              )}
              {job.pay && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border flex items-center gap-1">
                  <MdAttachMoney /> {job.pay}
                </span>
              )}
            </div>

            {/* Requirements */}
            {job.requirements && (
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Requirements:</span> {job.requirements}
              </p>
            )}

            {/* Footer Row */}
            <div className="flex justify-between items-center text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <FaMapMarkerAlt className="text-gray-500" />
                {job.location}
              </div>
              <p>{timeAgo(job.createdAt)}</p>
            </div>

            {/* Apply + Delete */}
            <div className="flex justify-between mt-3">
              {job.applyUrl && (
                <a
                  href={job.applyUrl}
                  target="_blank"
                  className="text-blue-600 text-sm font-medium underline"
                  rel="noopener noreferrer"
                >
                  Apply
                </a>
              )}
              <button
                onClick={() => handleDelete(job._id)}
                className="text-red-600 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
