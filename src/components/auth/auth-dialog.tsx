


"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Crown,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  UserRound,
} from "lucide-react";

import { toast } from "sonner";

import {
  useLogin,
  useRegistration,
} from "@/hooks";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import GoogleLoginComponent from "../modules/google-login/google-login";
import { jwtUtils } from "@/utils/jwt";

// ========================================
// TYPES
// ========================================

type UserRole =
  | "CUSTOMER"
  | "PROVIDER"
  | "ADMIN"
  | "SUPER_ADMIN";

type AuthMode = "login" | "register";

type AuthResponse = {
  success?: boolean;
  message?: string;
  error?: string;

  user?: {
    role?: UserRole;
    name?: string;
    email?: string;
  };

  data?: {
    accessToken?: string;

    user?: {
      role?: UserRole;
      name?: string;
      email?: string;
    };
  };
};

// ========================================
// DEFAULT DEMO CREDENTIALS
// ========================================

const defaultCredentials: Record<
  UserRole,
  {
    email: string;
    password: string;
  }
> = {
  ADMIN: {
    email: "mofassel318@gmail.com",
    password: "Mofassel317@",
  },

  SUPER_ADMIN: {
    email: "mofassel6145@gmail.com",
    password: "Mofassel317@",
  },

  PROVIDER: {
    email: "mofassel320@gmail.com",
    password: "Mofassel317@",
  },

  CUSTOMER: {
    email: "mofassel100@gmail.com",
    password: "Mofassel317@",
  },
};

// ========================================
// ROLE CONFIGURATION
// ========================================

const roles = [
  {
    value: "ADMIN",
    label: "Admin",
    icon: ShieldCheck,
  },
  {
    value: "SUPER_ADMIN",
    label: "Super Admin",
    icon: Crown,
  },
  {
    value: "PROVIDER",
    label: "Provider",
    icon: Store,
  },
  {
    value: "CUSTOMER",
    label: "Customer",
    icon: User,
  },
] as const;

// ========================================
// DASHBOARD ROUTES
// ========================================

const dashboardRoutes: Record<UserRole, string> = {
  CUSTOMER: "/dashboard",
  PROVIDER: "/provider",
  ADMIN: "/admin",
  SUPER_ADMIN: "/admin",
};

// ========================================
// AUTH DIALOG
// ========================================

export default function AuthDialog() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // ======================================
  // STATES
  // ======================================

  const [open, setOpen] = useState(false);

  const [mode, setMode] = useState<AuthMode>("login");

  const [role, setRole] = useState<UserRole>("CUSTOMER");

  const [name, setName] = useState("");

  const [email, setEmail] = useState(
    defaultCredentials.CUSTOMER.email
  );

  const [password, setPassword] = useState(
    defaultCredentials.CUSTOMER.password
  );

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [errorShow, setError] = useState("");

  // ======================================
  // TANSTACK QUERY
  // ======================================

  const {
    mutate: login,
    isPending: loginPending,
  } = useLogin();

  const {
    mutate: registration,
    isPending: registrationPending,
  } = useRegistration();

  const busy = loginPending || registrationPending;

  // ======================================
  // SELECT ROLE
  // ======================================

  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);

    // Automatically fill email
    setEmail(
      defaultCredentials[selectedRole].email
    );

    // Automatically fill password
    setPassword(
      defaultCredentials[selectedRole].password
    );

    setError("");
    setShowPassword(false);
  };

  // ======================================
  // RESET FIELDS
  // ======================================

  const resetFields = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);

    setError("");
  };

  // ======================================
  // REFRESH AFTER AUTHENTICATION
  // ======================================

  const refreshAfterAuth = async (
    destination: string
  ) => {
    setOpen(false);

    resetFields();

    await queryClient.invalidateQueries({
      queryKey: ["auth", "me"],
    });

    router.replace(destination);

    router.refresh();
  };

  // ======================================
  // SWITCH LOGIN / REGISTER
  // ======================================

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);

    setPassword("");
    setConfirmPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);

    setError("");

    // Restore selected role credentials
    // when returning to login.
    if (nextMode === "login") {
      setEmail(defaultCredentials[role].email);
      setPassword(defaultCredentials[role].password);
    }
  };

  // ======================================
  // LOGIN
  // ======================================

  const handleLogin = () => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    setError("");

    login(
      {
        email: normalizedEmail,
        password,
        // role,
      },
      {
        onSuccess: async (res) => {
          const result = res as unknown as AuthResponse;

          if (result.success === false) {
            toast.error(
              result.message || "Login failed."
            );
            return;
          }

          // Read the role returned by your backend.
          // Never trust the frontend selected role
          // for authorization or dashboard access.

         const  userData = jwtUtils.verifyToken(result.data?.accessToken as string, process.env.NEXT_PUBLIC_JWT_ACCESS_SECRET as string)
     console.log(userData)
     
        const verifiedRole =
          userData.data?.role  ?? userData.data?.role;
console.log(verifiedRole)
        const destination =
          verifiedRole && dashboardRoutes[verifiedRole]
            ? dashboardRoutes[verifiedRole]
            : "/";

        toast.success(result.message || "Login successful.");

        await refreshAfterAuth(destination);
        },

        onError: (error: Error) => {
          setError(
            error.message ||
              "Please enter a valid email or password."
          );

          toast.error(
            error.message ||
              "Something went wrong. Please try again."
          );
        },
      }
    );
  };

  // ======================================
  // REGISTRATION
  // ======================================

  const handleRegistration = () => {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim();

    if (normalizedName.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!normalizedEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      toast.error(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    // Public registration is customer-only.
    registration(
      {
        name: normalizedName,
        email: normalizedEmail,
        password,
      },
      {
        onSuccess: (res) => {
          const result = res as unknown as AuthResponse;

          if (result.success === false) {
            toast.error(
              result.message ||
                "Registration failed."
            );
            return;
          }

          toast.success(
            result.message ||
              "Registration successful."
          );

          const params = new URLSearchParams({
            email: normalizedEmail,
          });

          setOpen(false);
          resetFields();

          router.push(
            `/register/verify-account?${params.toString()}`
          );
        },

        onError: (error: Error) => {
          toast.error(
            error.message ||
              "Registration failed. Please try again."
          );
        },
      }
    );
  };

  // ======================================
  // FORM SUBMIT
  // ======================================

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busy) return;

    if (mode === "login") {
      handleLogin();
    } else {
      handleRegistration();
    }
  };

  // ======================================
  // UI
  // ======================================

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (busy && !nextOpen) return;

        setOpen(nextOpen);

        if (!nextOpen) {
          resetFields();
          setMode("login");
          setRole("CUSTOMER");
        }
      }}
    >
      {/* TRIGGER */}

     <DialogTrigger
    type="button"
    className="group inline-flex items-center justify-center gap-2 rounded-lg 
    bg-gradient-to-r from-teal-600 to-blue-600 px-5 py-2.5 
    text-sm font-semibold text-white shadow-lg transition-all 
    hover:scale-105 hover:shadow-violet-500/30"
  >
    Sign In
    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
  </DialogTrigger>

      {/* DIALOG CONTENT */}

      <DialogContent
        className="
          w-[calc(100%-1rem)]
          max-w-[440px]
          max-h-[calc(100dvh-1rem)]
          overflow-y-auto
          overscroll-contain
          rounded-2xl
          border border-slate-200/80
          bg-white p-0 shadow-2xl
          sm:w-[calc(100%-2rem)]
          sm:max-w-[460px]
          md:max-w-[480px]
          dark:border-white/10
          dark:bg-[#0b1020]
        "
      >
        <div className="relative isolate overflow-hidden rounded-2xl">

          {/* BACKGROUND EFFECTS */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            <div className="absolute -right-20 -top-24 h-52 w-52 animate-pulse rounded-full bg-violet-500/15 blur-3xl sm:h-64 sm:w-64" />

            <div className="absolute -left-20 top-36 h-48 w-48 animate-pulse rounded-full bg-blue-500/15 blur-3xl" />

            <div className="absolute bottom-0 right-1/4 h-32 w-32 animate-pulse rounded-full bg-fuchsia-500/10 blur-3xl" />
          </div>

          <div className="px-4 pb-5 pt-5 sm:px-6 sm:pb-7 sm:pt-6 md:px-8">

            {/* HEADER */}

            <DialogHeader className="mb-5 text-left sm:mb-6">

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-teal-500-500 text-white shadow-lg shadow-violet-500/25 sm:h-12 sm:w-12">
                  <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 text-xs text-emerald-600 dark:text-emerald-400 sm:px-3">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Secure access
                </div>

              </div>

              <DialogTitle className="text-xl font-bold tracking-tight sm:text-2xl">
                {mode === "login"
                  ? "Welcome back"
                  : "Create your account"}
              </DialogTitle>

              <DialogDescription className="text-sm leading-6">
                {mode === "login"
                  ? "Sign in to continue to your MOFHAF account."
                  : "Join MOFHAF and start your shopping journey."}
              </DialogDescription>

            </DialogHeader>

            {/* ROLE SELECTION */}

            {mode === "login" && (
              <div className="mb-5 space-y-3">

                <Label className="text-sm font-semibold">
                  Select Account Type
                </Label>

                <div className="grid grid-cols-2 gap-3">

                  {roles.map((item) => {
                    const Icon = item.icon;
                    const active = role === item.value;

                    return (
                      <Button
                        key={item.value}
                        type="button"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          handleRoleChange(item.value)
                        }
                        className={`h-16 flex-col gap-2 rounded-xl border transition-all duration-300 ${
                          active
                            ? "border-violet-500 bg-teal-600 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-700 hover:text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-violet-400 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        }`}
                      >
                        <Icon className="size-5" />

                        <span className="text-sm font-semibold">
                          {item.label}
                        </span>
                      </Button>
                    );
                  })}

                </div>
              </div>
            )}

            {/* LOGIN / REGISTER TABS */}

            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5 sm:mb-6">

              {(["login", "register"] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={busy}
                    onClick={() => switchMode(item)}
                    aria-pressed={mode === item}
                    className={`min-h-11 rounded-lg px-2 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                      mode === item
                        ? "bg-white text-teal-700 shadow-sm dark:bg-white/10 dark:text-violet-300"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {item === "login"
                      ? "Sign in"
                      : "Create account"}
                  </button>
                )
              )}

            </div>

            {/* AUTH FORM */}

            <form
              className="space-y-4"
              onSubmit={handleSubmit}
            >

              {/* NAME */}

              {mode === "register" && (
                <div className="space-y-2">

                  <Label htmlFor="auth-name">
                    Full name
                  </Label>

                  <div className="relative">
                    <UserRound className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                    <Input
                      id="auth-name"
                      name="name"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className="h-11 min-w-0 pl-10"
                      value={name}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                      disabled={busy}
                      required
                      minLength={2}
                    />
                  </div>

                </div>
              )}

              {/* EMAIL */}

              <div className="space-y-2">

                <Label htmlFor="auth-email">
                  Email address
                </Label>

                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                  <Input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="h-11 min-w-0 pl-10"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    disabled={busy}
                    required
                  />
                </div>

              </div>

              {/* PASSWORD */}

              <div className="space-y-2">

                <Label htmlFor="auth-password">
                  Password
                </Label>

                <div className="relative">

                  <LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                  <Input
                    id="auth-password"
                    name="password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    autoComplete={
                      mode === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    placeholder="Enter your password"
                    className="h-11 min-w-0 pl-10 pr-11"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    disabled={busy}
                    minLength={
                      mode === "register" ? 8 : undefined
                    }
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={busy}
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    className="absolute right-3 top-2.5 flex h-6 w-6 items-center justify-center text-slate-400 hover:text-violet-500"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              {mode === "register" && (
                <div className="space-y-2">

                  <Label htmlFor="auth-confirm-password">
                    Confirm password
                  </Label>

                  <div className="relative">

                    <LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                    <Input
                      id="auth-confirm-password"
                      name="confirmPassword"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      autoComplete="new-password"
                      placeholder="Confirm your password"
                      className="h-11 min-w-0 pl-10 pr-11"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      disabled={busy}
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      disabled={busy}
                      onClick={() =>
                        setShowConfirmPassword(
                          (value) => !value
                        )
                      }
                      className="absolute right-3 top-2.5 flex h-6 w-6 items-center justify-center text-slate-400 hover:text-violet-500"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                  </div>

                  {confirmPassword.length > 0 &&
                    password !== confirmPassword && (
                      <p className="text-xs text-red-500">
                        Passwords do not match.
                      </p>
                    )}

                </div>
              )}

              {/* LOGIN ERROR */}

              {mode === "login" && errorShow && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2">
                  <p className="text-sm text-red-500">
                    {errorShow}
                  </p>
                </div>
              )}

              {/* FORGOT PASSWORD */}

              {mode === "login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Connect your password reset flow here."
                      )
                    }
                    className="min-h-8 text-sm font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* SUBMIT BUTTON */}

              <Button
                type="submit"
                disabled={busy}
                className="h-11 w-full bg-gradient-to-r from-violet-600 to-blue-600 font-semibold text-white shadow-md shadow-violet-500/20 transition hover:from-violet-700 hover:to-blue-700"
              >
                {busy ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {mode === "login"
                      ? `Sign in as ${
                          roles.find(
                            (item) => item.value === role
                          )?.label
                        }`
                      : "Create account"}

                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

            </form>

            {/* GOOGLE LOGIN */}

            {mode === "login" && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <Separator className="flex-1" />

                  <span className="shrink-0 text-xs text-muted-foreground">
                    OR CONTINUE WITH
                  </span>

                  <Separator className="flex-1" />
                </div>

                <GoogleLoginComponent />
              </>
            )}

            {/* FOOTER */}

            <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
              {mode === "login"
                ? "Securely access your MOFHAF account."
                : "By creating an account, you agree to our Terms and Privacy Policy."}
            </p>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
