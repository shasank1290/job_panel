"use client";
import Image from "next/image";
import useSWR from "swr";
import Link from "next/link";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";

interface Job {
  _id: string;
  companyLogo?: string;
  title: string;
  companyName?: string;
  requirements?: string;
  location: string;
  level?: string;
  jobType?: string;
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
  const diff = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diff === 0) return "Posted today";
  if (diff === 1) return "Posted 1 day ago";
  return `Posted ${diff} days ago`;
}

// -------- Banner Component ----------
function JobsBanner({ jobCount }: { jobCount: number }) {
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className="py-10 px-6 text-center rounded-b-2xl shadow-lg"
      style={{ backgroundColor: "#ffde59", color: "#000" }}
    >
      <h1 className="text-3xl md:text-4xl font-bold">Product Management Jobs</h1>
      <p className="mt-2 text-lg opacity-90">
        Discover opportunities explicitly curated for aspiring product managers.
      </p>
      <div className="mt-4 inline-block bg-white text-black font-medium px-4 py-2 rounded-lg shadow">
        🟢 Last Updated on {today}
      </div>
    </div>
  );
}

// -------- User Dashboard ----------
export default function UserJobs() {
  const { data, error, isLoading } = useSWR<Job[]>("/api/jobs", fetcher);
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [levelFilter, setLevelFilter] = useState("All Levels");

  // 🔹 Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 12; // fixed jobs per page (default 12)

  // 🔹 Reset filters handler
  const resetFilters = () => {
    setLocationFilter("All Locations");
    setLevelFilter("All Levels");
  };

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

  if (!data) return null;

  // 🔹 SORT JOBS: Latest createdAt first
  const sortedData = [...data].sort((a, b) => {
    const dateA = new Date(a.createdAt ?? 0).getTime();
    const dateB = new Date(b.createdAt ?? 0).getTime();
    return dateB - dateA; // descending
  });

  // Get unique filter values from sorted data
  const locations = [
    "All Locations",
    ...new Set(sortedData.map((job) => job.location)),
  ];
  const levels = [
    "All Levels",
    ...new Set(sortedData.map((job) => job.level || "Other")),
  ];

  // Apply filters
  const filteredJobs = sortedData.filter((job) => {
    return (
      (locationFilter === "All Locations" || job.location === locationFilter) &&
      (levelFilter === "All Levels" || job.level === levelFilter)
    );
  });

  // 🔹 Pagination logic
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  const startIndex = (currentPage - 1) * jobsPerPage;
  const currentJobs = filteredJobs.slice(
    startIndex,
    startIndex + jobsPerPage
  );

  return (
    <div>
      {/* Banner */}
      <JobsBanner jobCount={sortedData.length} />

      {/* Filters */}
      <div className="flex flex-wrap justify-center gap-4 p-6">
        <select
          className="px-4 py-2 border rounded-lg shadow"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
        >
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <select
          className="px-4 py-2 border rounded-lg shadow"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
        >
          {levels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <button
          onClick={resetFilters}
          className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg shadow"
        >
          Reset Filters
        </button>
      </div>

      {/* Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        {currentJobs.map((job) => (
          <Link
            key={job._id}
            href={`/jobs/${job._id}`}
            className="p-5 border rounded-xl shadow bg-white flex flex-col gap-3 hover:shadow-lg transition cursor-pointer"
          >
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
                <p className="text-gray-500 text-sm">
                  {job.companyName?.slice(0, 40)}
                </p>
              </div>
            </div>

            {/* Tags */}
            <div className="flex gap-2 flex-wrap">
              {job.level && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border">
                  {job.level}
                </span>
              )}
              {job.jobType && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border">
                  {job.jobType}
                </span>
              )}
              {job.pay && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 border">
                  💰 {job.pay}
                </span>
              )}
            </div>

            {/* Footer Row */}
            <div className="flex justify-between items-center text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <FaMapMarkerAlt className="text-gray-500" />
                {job.location}
              </div>
              <p>{timeAgo(job.createdAt)}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-center items-center gap-4 p-6">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
