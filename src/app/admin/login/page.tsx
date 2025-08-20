"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { IoMdMail } from "react-icons/io";
import { FaLock, FaEye } from "react-icons/fa";
import { GoEyeClosed } from "react-icons/go";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";

const AdminLogin = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToast = toast.loading("Logging in...");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        toast.error("Invalid credentials", { id: loadingToast });
      } else {
        toast.success("Login successful!", { id: loadingToast });
        router.push("/admin/dashboard");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong", { id: loadingToast });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="flex flex-col gap-4 bg-white p-8 w-[450px] rounded-2xl font-sans shadow-xl"
      >
        <div className="flex flex-col">
          <label className="text-gray-900 font-semibold mb-1">Email</label>
          <div className="flex items-center h-[50px] border border-gray-300 rounded-lg px-3 bg-gray-50 focus-within:border-blue-600 transition-all">
            <IoMdMail />
            <input
              type="email"
              placeholder="Enter your Email"
              className="ml-2 w-full h-full bg-transparent border-none focus:outline-none text-gray-800 placeholder-gray-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex flex-col">
          <label className="text-gray-900 font-semibold mb-1">Password</label>
          <div className="flex items-center h-[50px] border border-gray-300 rounded-lg px-3 bg-gray-50 focus-within:border-blue-600 transition-all">
            <FaLock />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your Password"
              className="ml-2 w-full h-full bg-transparent border-none focus:outline-none text-gray-800 placeholder-gray-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="ml-2 text-gray-600"
            >
              {showPassword ? <GoEyeClosed /> : <FaEye />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full h-[50px] mt-5 bg-black hover:bg-neutral-800 text-white text-sm font-medium rounded-lg shadow-lg"
        >
          Sign In
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
