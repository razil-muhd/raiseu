"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
  User,
  Mail,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";

interface AuthPageProps {
  mode: "signup" | "login";
}

interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder: string;
  icon: React.ElementType;
  value: string;
  onChange: (value: string) => void;
  showToggle?: boolean;
  isVisible?: boolean;
  onToggle?: () => void;
  error?: string;
  requiredField?: boolean;
}

interface ToastState {
  message: string;
  type: "success" | "error";
}

function FloatingOrb({
  size,
  x,
  y,
  delay,
  duration,
}: {
  size: number;
  x: string;
  y: string;
  delay: number;
  duration: number;
}) {
  return (
    <motion.div
      className="pointer-events-none absolute rounded-full"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background:
          "radial-gradient(circle, rgba(255,225,61,0.35) 0%, rgba(255,225,61,0) 70%)",
      }}
      animate={{
        y: [0, -30, 0, 20, 0],
        x: [0, 15, -10, 5, 0],
        scale: [1, 1.15, 0.95, 1.08, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

function InputField({
  id,
  label,
  type = "text",
  placeholder,
  icon: Icon,
  value,
  onChange,
  showToggle,
  isVisible,
  onToggle,
  error,
  requiredField = true,
}: InputFieldProps) {
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);

  const hasError = Boolean(error) || (touched && !value.trim());

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="pl-0.5 text-sm font-semibold text-[#333333]"
        style={{ fontFamily: '"Nunito", sans-serif' }}
      >
        {label}
        {requiredField && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className="relative">
        <div
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200"
          style={{
            color: hasError
              ? "#E53E3E"
              : focused
                ? "#111111"
                : "#AAAAAA",
          }}
        >
          <Icon size={18} strokeWidth={1.8} />
        </div>

        <input
          id={id}
          type={
            showToggle
              ? isVisible
                ? "text"
                : "password"
              : type
          }
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);

            if (touched) {
              setTouched(false);
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setTouched(true);
          }}
          required
          aria-invalid={hasError}
          className="
            w-full
            rounded-2xl
            border
            bg-white/70
            py-3.5
            pl-11
            pr-12
            text-[15px]
            text-[#1F2022]
            placeholder-[#BBBBBB]
            outline-none
            transition-all
            duration-300
          "
          style={{
            borderColor: hasError
              ? "#E53E3E"
              : focused
                ? "#FFE13D"
                : "#E8E8E8",
            boxShadow: focused
              ? hasError
                ? "0 0 0 3px rgba(229, 62, 62, 0.18)"
                : "0 0 0 3px rgba(255,225,61,0.18)"
              : "none",
          }}
        />

        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="
              absolute
              right-4
              top-1/2
              -translate-y-1/2
              cursor-pointer
              text-[#999999]
              transition-colors
              duration-200
              hover:text-[#FFE13D]
            "
            aria-label={
              isVisible
                ? "Hide password"
                : "Show password"
            }
          >
            {isVisible ? (
              <EyeOff size={18} strokeWidth={1.8} />
            ) : (
              <Eye size={18} strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="pl-1 text-xs font-medium text-red-500"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AuthPage({
  mode,
}: AuthPageProps) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const { login, signup } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);
  const [showConfirm, setShowConfirm] =
    useState(false);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [loading, setLoading] = useState(false);

  const [isSubmitHovered, setIsSubmitHovered] =
    useState(false);

  const [toast, setToast] =
    useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (isSignup && !fullName.trim()) {
      next.fullName = "Full name is required";
    } else if (
      isSignup &&
      fullName.trim().length < 2
    ) {
      next.fullName =
        "Full name must be at least 2 characters";
    }

    if (!email.trim()) {
      next.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      next.email =
        "Enter a valid email address";
    }

    if (!password) {
      next.password = "Password is required";
    } else if (password.length < 8) {
      next.password =
        "Password must be at least 8 characters";
    }

    if (isSignup) {
      if (!confirmPassword) {
        next.confirmPassword =
          "Please confirm your password";
      } else if (
        password !== confirmPassword
      ) {
        next.confirmPassword =
          "Passwords do not match";
      }
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setErrors({});
    setToast(null);

    const isValid = validate();

    if (!isValid) {
      setToast({
        message:
          "Please fill in all required fields.",
        type: "error",
      });

      return;
    }

    setLoading(true);

    try {
      if (isSignup) {
        await signup(
          fullName.trim(),
          email.trim(),
          password
        );

        sessionStorage.setItem(
          "auth_success_message",
          "Account created successfully!"
        );

        router.push("/dashboard");
      } else {
        await login(
          email.trim(),
          password
        );

        sessionStorage.setItem(
          "auth_success_message",
          "Logged in successfully!"
        );

        router.push("/dashboard");
      }
    } catch (error: unknown) {
      console.error(error);

      let message =
        "Something went wrong. Please try again.";

      if (axios.isAxiosError(error)) {
        message =
          error.response?.data?.detail ||
          error.response?.data?.message ||
          message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      setErrors({
        submit: message,
      });

      setToast({
        message,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: {
      opacity: 0,
    },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 18,
    },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: [
          0.22,
          1,
          0.36,
          1,
        ] as const,
      },
    },
  };

  return (
    <div
      className="
        relative
        flex
        min-h-screen
        w-full
        items-center
        justify-center
        overflow-y-auto
        px-4
        py-8
      "
      style={{
        background:
          "linear-gradient(165deg, #F8F8F8 0%, #FFF8E0 40%, #FFF4C6 70%, #FFE13D 100%)",
      }}
    >
      <FloatingOrb
        size={260}
        x="5%"
        y="10%"
        delay={0}
        duration={8}
      />

      <FloatingOrb
        size={180}
        x="80%"
        y="5%"
        delay={1.2}
        duration={10}
      />

      <FloatingOrb
        size={320}
        x="70%"
        y="65%"
        delay={0.6}
        duration={9}
      />

      <FloatingOrb
        size={140}
        x="15%"
        y="75%"
        delay={2}
        duration={7}
      />

      <FloatingOrb
        size={100}
        x="50%"
        y="85%"
        delay={1.5}
        duration={11}
      />

      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
        }}
      />

      <motion.div
        initial={{
          opacity: 0,
          y: 40,
          scale: 0.96,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.7,
          ease: [
            0.22,
            1,
            0.36,
            1,
          ],
        }}
        className="
          relative
          z-10
          w-full
          max-w-[440px]
          rounded-3xl
          border
          border-white/40
          px-6
          py-8
          sm:px-10
          sm:py-10
        "
        style={{
          background:
            "rgba(255, 255, 255, 0.55)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter:
            "blur(24px)",
          boxShadow:
            "0 8px 40px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        <motion.button
          type="button"
          onClick={() => router.push("/")}
          initial={{
            opacity: 0,
            x: -10,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            duration: 0.5,
            ease: [
              0.22,
              1,
              0.36,
              1,
            ],
          }}
          whileHover={{
            scale: 1.1,
          }}
          whileTap={{
            scale: 0.9,
          }}
          className="
            absolute
            left-5
            top-5
            z-20
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-full
            border
            border-[#E8E8E8]
            bg-white/60
            text-[#555555]
            transition-all
            duration-200
            hover:border-[#FFE13D]
            hover:bg-white
            hover:text-[#FFE13D]
            cursor-pointer
          "
          aria-label="Back to home"
        >
          <ChevronLeft
            size={18}
            strokeWidth={2}
          />
        </motion.button>

        <motion.form
          onSubmit={handleSubmit}
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col"
        >
          <motion.div
            variants={itemVariants}
            className="mb-2 flex justify-center"
          >
            <Link href="/">
              <Image
                src="/images/logo-main.png"
                alt="RAISEU"
                width={110}
                height={38}
                priority
                className="h-auto w-[95px] sm:w-[110px]"
              />
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mb-5 text-center"
          >
            <h1
              className="text-[26px] font-bold tracking-[-0.03em] text-[#1F2022] sm:text-[30px]"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
              }}
            >
              {isSignup ? (
                <>
                  Create your{" "}
                  <span className="text-[#E5C200]">
                    account
                  </span>
                </>
              ) : (
                <>
                  Welcome{" "}
                  <span className="text-[#E5C200]">
                    back
                  </span>
                </>
              )}
            </h1>

            <p className="mt-2 text-sm text-[#777777]">
              {isSignup
                ? "Sign up to start raising your CV"
                : "Log in to continue where you left off"}
            </p>

            {errors.submit && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -5,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="
                  mt-3.5
                  rounded-2xl
                  border
                  border-red-100
                  bg-red-50/50
                  px-4
                  py-3
                  text-xs
                  font-semibold
                  text-red-500
                "
              >
                {errors.submit}
              </motion.div>
            )}
          </motion.div>

          <div className="flex flex-col gap-3">
            {isSignup && (
              <motion.div variants={itemVariants}>
                <InputField
                  id="fullName"
                  label="Full Name"
                  placeholder="Enter your full name"
                  icon={User}
                  value={fullName}
                  onChange={(value) => {
                    setFullName(value);

                    if (errors.fullName) {
                      setErrors((prev) => {
                        const next = {
                          ...prev,
                        };

                        delete next.fullName;

                        return next;
                      });
                    }
                  }}
                  error={errors.fullName}
                />
              </motion.div>
            )}

            <motion.div variants={itemVariants}>
              <InputField
                id="email"
                label="Email"
                type="email"
                placeholder="Enter your email"
                icon={Mail}
                value={email}
                onChange={(value) => {
                  setEmail(value);

                  if (errors.email) {
                    setErrors((prev) => {
                      const next = {
                        ...prev,
                      };

                      delete next.email;

                      return next;
                    });
                  }
                }}
                error={errors.email}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <InputField
                id="password"
                label="Password"
                placeholder={
                  isSignup
                    ? "Create a password"
                    : "Enter your password"
                }
                icon={Lock}
                value={password}
                onChange={(value) => {
                  setPassword(value);

                  if (errors.password) {
                    setErrors((prev) => {
                      const next = {
                        ...prev,
                      };

                      delete next.password;

                      return next;
                    });
                  }
                }}
                showToggle
                isVisible={showPassword}
                onToggle={() =>
                  setShowPassword(
                    (previous) => !previous
                  )
                }
                error={errors.password}
              />
            </motion.div>

            {isSignup && (
              <motion.div variants={itemVariants}>
                <InputField
                  id="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  icon={ShieldCheck}
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);

                    if (errors.confirmPassword) {
                      setErrors((prev) => {
                        const next = {
                          ...prev,
                        };

                        delete next.confirmPassword;

                        return next;
                      });
                    }
                  }}
                  showToggle
                  isVisible={showConfirm}
                  onToggle={() =>
                    setShowConfirm(
                      (previous) => !previous
                    )
                  }
                  error={errors.confirmPassword}
                />
              </motion.div>
            )}
          </div>

          <motion.div
            variants={itemVariants}
            className="mt-5"
          >
            <motion.button
              type="submit"
              disabled={loading}
              onMouseEnter={() =>
                setIsSubmitHovered(true)
              }
              onMouseLeave={() =>
                setIsSubmitHovered(false)
              }
              whileHover={{
                scale: 1.025,
              }}
              whileTap={{
                scale: 0.97,
              }}
              className="
                group
                flex
                w-full
                items-center
                justify-center
                gap-2.5
                rounded-2xl
                py-3.5
                text-[15px]
                font-bold
                tracking-wide
                transition-all
                duration-300
                disabled:cursor-not-allowed
                disabled:opacity-60
                cursor-pointer
              "
              style={{
                background: loading
                  ? "#333333"
                  : "linear-gradient(135deg, #111111 0%, #2A2A2A 100%)",
                boxShadow:
                  "0 4px 14px rgba(0,0,0,0.15)",
                color:
                  isSubmitHovered && !loading
                    ? "#FFE13D"
                    : "#FFFFFF",
              }}
            >
              {loading ? (
                <motion.div
                  className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              ) : (
                <>
                  <span>
                    {isSignup
                      ? "Sign Up"
                      : "Login"}
                  </span>

                  <motion.span
                    className="inline-block"
                    animate={{
                      x: [0, 4, 0],
                    }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <ArrowRight
                      size={18}
                      strokeWidth={2.2}
                    />
                  </motion.span>
                </>
              )}
            </motion.button>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-4 text-center text-sm text-[#777777]"
          >
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="
                    font-bold
                    text-[#111111]
                    underline
                    decoration-[#FFE13D]
                    decoration-2
                    underline-offset-2
                    transition-colors
                    duration-200
                    hover:text-[#FFE13D]
                    cursor-pointer
                  "
                >
                  Login
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="
                    font-bold
                    text-[#111111]
                    underline
                    decoration-[#FFE13D]
                    decoration-2
                    underline-offset-2
                    transition-colors
                    duration-200
                    hover:text-[#FFE13D]
                    cursor-pointer
                  "
                >
                  Sign Up
                </Link>
              </>
            )}
          </motion.p>
        </motion.form>
      </motion.div>

      {toast && (
        <motion.div
          initial={{
            opacity: 0,
            y: -20,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: -10,
          }}
          className={`
            fixed
            left-6
            right-6
            top-6
            sm:left-auto
            sm:right-6
            z-[100]
            flex
            max-w-sm
            items-center
            gap-3.5
            rounded-2xl
            border
            bg-white/95
            px-5
            py-4
            shadow-xl
            backdrop-blur-md
            ${
              toast.type === "success"
                ? "border-green-100"
                : "border-red-100"
            }
          `}
          style={{
            boxShadow:
              "0 20px 25px -5px rgba(0,0,0,0.06), 0 10px 10px -5px rgba(0,0,0,0.04)",
          }}
        >
          {toast.type === "success" ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-500">
              <CheckCircle2
                size={17}
                strokeWidth={2.5}
              />
            </div>
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle
                size={17}
                strokeWidth={2.5}
              />
            </div>
          )}

          <div className="flex flex-col text-left">
            <span
              className={`text-sm font-bold ${
                toast.type === "success"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {toast.type === "success"
                ? "Success"
                : "Error"}
            </span>

            <span className="mt-0.5 text-xs leading-relaxed text-[#777777]">
              {toast.message}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setToast(null)}
            className="
              ml-2
              flex
              h-6
              w-6
              cursor-pointer
              items-center
              justify-center
              rounded-full
              text-[#999999]
              hover:bg-gray-50
              hover:text-[#1F2022]
            "
            aria-label="Close notification"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </motion.div>
      )}
    </div>
  );
}