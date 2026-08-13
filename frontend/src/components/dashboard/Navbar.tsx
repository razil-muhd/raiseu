"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  LogOut,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const [profileHovered, setProfileHovered] =
    useState(false);

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { user, logout } = useAuth();

  const displayName =
    user?.name?.trim() || "User";

  const avatarLetter =
    displayName.charAt(0).toUpperCase();

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-[#F0F0F0] bg-white/85 px-6 py-4 backdrop-blur-md sm:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* LOGO */}
        <Link
          href="/"
          className="flex cursor-pointer items-center transition-transform duration-200 hover:scale-[1.01]"
        >
          <Image
            src="/images/logo-main.png"
            alt="RAISEU"
            width={105}
            height={36}
            priority
            className="h-auto w-[95px] sm:w-[105px]"
          />
        </Link>

        {/* USER PROFILE */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            onMouseEnter={() =>
              setProfileHovered(true)
            }
            onMouseLeave={() =>
              setProfileHovered(false)
            }
            className="
              flex
              cursor-pointer
              items-center
              gap-3
              rounded-full
              py-1.5
              pl-1.5
              pr-2
              transition-colors
              duration-200
              hover:bg-[#F8F9FA]
            "
          >
            {/* Avatar */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFE13D] text-sm font-bold text-[#1F2022]">
              {avatarLetter}
            </div>

            {/* Dynamic name */}
            <span
              className="hidden text-sm font-semibold transition-colors duration-200 md:block"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
                color:
                  profileHovered ||
                  showLogoutModal
                    ? "#E5C200"
                    : "#1F2022",
              }}
            >
              {displayName}
            </span>

            {/* Logout icon */}
            <LogOut
              size={18}
              strokeWidth={2}
              className="transition-colors duration-200"
              style={{
                color:
                  profileHovered ||
                  showLogoutModal
                    ? "#E5C200"
                    : "#777777",
              }}
            />
          </button>
        </div>
      </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {mounted && createPortal(
        <AnimatePresence>
          {showLogoutModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              {/* Backdrop overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLogoutModal(false)}
                className="absolute inset-0 bg-black/50 backdrop-blur-md"
              />

              {/* Modal Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative z-10 w-full max-w-[360px] rounded-2xl bg-white p-6 shadow-2xl border border-[#F0F0F0] mx-4"
              >
                <h3 
                  className="text-lg font-bold text-[#1F2022] mb-2"
                  style={{ fontFamily: '"Nunito", sans-serif' }}
                >
                  Log out
                </h3>
                <p className="text-sm text-[#777777] mb-6">
                  Are you sure you want to log out of your account?
                </p>
                
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowLogoutModal(false)}
                    className="
                      flex-1
                      rounded-full
                      border
                      border-[#E8E8E8]
                      bg-transparent
                      px-4
                      py-2.5
                      text-sm
                      font-semibold
                      text-[#555555]
                      transition-all
                      duration-200
                      hover:bg-[#F8F9FA]
                      cursor-pointer
                    "
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLogoutModal(false);
                      logout();
                    }}
                    className="
                      flex-1
                      rounded-full
                      bg-red-500
                      px-4
                      py-2.5
                      text-sm
                      font-semibold
                      text-white
                      transition-all
                      duration-200
                      hover:bg-red-600
                      cursor-pointer
                    "
                  >
                    Log Out
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}