"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { FaMapMarkerAlt } from "react-icons/fa";
import toast from "react-hot-toast";

// -------- Types ----------
interface Job {
  _id: string;
  companyLogo?: string;
  title: string;
  requirements?: string;
  location: string;
  level?: string;
  pay?: string;
  applyUrl?: string;
  createdAt?: string;
  companyName?: string; 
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
        Discover exclusive opportunities curated specifically for Product Managers
      </p>
      <div className="mt-4 inline-block bg-white text-black font-medium px-4 py-2 rounded-lg shadow">
        🟢 Last Updated on {today}
      </div>
    </div>
  );
}

// -------- Job Detail Page ----------
export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [jobCount, setJobCount] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // 👈 NEW

  useEffect(() => {
    async function fetchJob() {
      try {
        toast.loading("Loading job details...", { id: "job-toast" });
        const res = await fetch(`/api/jobs/${id}`);
        if (!res.ok) throw new Error("Failed to fetch job");
        const data = await res.json();
        setJob(data);
        toast.dismiss("job-toast");
      } catch (err) {
        console.error(err);
        toast.error("❌ Failed to load job", { id: "job-error" });
      }
    }

    async function fetchCount() {
      try {
        const res = await fetch("/api/jobs");
        if (res.ok) {
          const jobs = await res.json();
          setJobCount(jobs.length);
        }
      } catch (err) {
        console.error(err);
      }
    }

    if (id) fetchJob();
    fetchCount();
  }, [id]);

  if (!job) return null;

  // -------- Handle Form Submit --------
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    console.log("Form submitted to Google Sheets")
    e.preventDefault();
    if (isSubmitting) return; // 👈 prevent double submit

    setIsSubmitting(true);
    toast.loading("Submitting application...", { id: "apply-toast" });

    const formData = new FormData(e.currentTarget);
    const application = {
      jobId: job._id,
      jobTitle: job.title,
      companyName: job.companyName,
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      submittedAt: new Date().toISOString(),
    };

    try {
      // 1️⃣ Save to MongoDB
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(application),
      });

      if (!res.ok) throw new Error("Failed to submit");

      // 2️⃣ Forward to Google Sheets (fire and forget)
      fetch(
        "https://script.google.com/macros/s/AKfycbwnOfSskg3Vtyp-rbBEPOCj-lQrBeh2aU4fv1hgQtZ6RjYtHm1FWddPUOxtyiqayBTfMw/exec",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...application, sheet: "Job Portal Leads" }),
          mode: "no-cors",
        }
      ).catch((err) => console.error("Google Sheets error:", err));

      toast.success("✅ Application submitted!", { id: "apply-toast" });
      setShowForm(false);

      if (job.applyUrl) {
        window.location.href = job.applyUrl;
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Something went wrong", { id: "apply-toast" });
    } finally {
      setIsSubmitting(false); // 👈 reset
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <JobsBanner jobCount={jobCount} />

      {/* Back Button */}
      <div className="max-w-5xl mx-auto mt-6 px-4">
        <button
          onClick={() => router.push("/")}
          className="text-blue-600 hover:underline mb-4 flex items-center"
        >
          ← Back to All Jobs
        </button>
      </div>

      {/* Job Detail Card */}
      <div className="max-w-5xl mx-auto bg-white shadow rounded-xl p-6">
        <div className="flex items-center gap-4 mb-4">
          {job.companyLogo && (
            <Image
              src={job.companyLogo}
              alt="Company Logo"
              width={60}
              height={60}
              className="w-16 h-16 object-contain border rounded-md"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            {job.companyName && <p className="text-gray-600">{job.companyName}</p>}
            <div className="flex items-center gap-2 text-gray-600 mt-1">
              <FaMapMarkerAlt /> {job.location}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-4 text-sm text-gray-600">
          {job.level && <span className="px-2 py-1 border rounded">{job.level}</span>}
          {job.pay && <span className="px-2 py-1 border rounded">💰 {job.pay}</span>}
          {job.createdAt && (
            <span className="px-2 py-1 border rounded">
              Posted {new Date(job.createdAt).toDateString()}
            </span>
          )}
        </div>

        {job.requirements && (
          <>
            <h2 className="text-lg font-semibold mb-2">Job Details</h2>
            <p className="text-gray-700 mb-4 whitespace-pre-line">{job.requirements}</p>
          </>
        )}

        {job.applyUrl && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-block mt-4 px-6 py-2 bg-black text-white rounded-lg shadow hover:bg-gray-800 transition"
          >
            Apply Now
          </button>
        )}
      </div>

      {/* -------- Popup Form Modal -------- */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div
            className="bg-[#ffde59] rounded-xl shadow-lg p-6 w-full max-w-lg relative"
            style={{ color: "#000" }}
          >
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-black text-xl font-bold"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-center mb-4">Fill this form to Apply</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex gap-3">
                <input
                  name="firstName"
                  type="text"
                  placeholder="First Name"
                  required
                  className="w-1/2 border px-3 py-2 rounded-lg"
                  disabled={isSubmitting}
                />
                <input
                  name="lastName"
                  type="text"
                  placeholder="Last Name"
                  required
                  className="w-1/2 border px-3 py-2 rounded-lg"
                  disabled={isSubmitting}
                />
              </div>
              <input
                name="email"
                type="email"
                placeholder="Your Email"
                required
                className="border px-3 py-2 rounded-lg"
                disabled={isSubmitting}
              />
              <input
                name="phone"
                type="tel"
                placeholder="+91"
                required
                maxLength={10}
                className="border px-3 py-2 rounded-lg"
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-4 py-2 rounded-lg mt-2 text-white ${
                  isSubmitting
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-black hover:bg-gray-800"
                }`}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
