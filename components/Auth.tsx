"use client";

import {
  SignInInput,
  SigninSchema,
  SignUpInput,
  SignupSchema,
} from "@/validators/auth.validator";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "./ui/button";
import {
  Eye,
  EyeOff,
  Github,
  Loader2,
  Lock,
  Mail,
  Music,
  Notebook,
  Twitter,
  User,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { useMutation } from "@tanstack/react-query";
import { signIn, signUp, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ThemeToggle } from "./ThemeToggle";
import { LogoMark } from "./CortexLogo";

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

const SOURCES: {
  icon: LucideIcon;
  x: number;
  y: number;
  d: string;
  delay: string;
  bends: [number, number][];
  edge: [number, number];
}[] = [
  {
    icon: Youtube,
    x: -470,
    y: -250,
    d: "M-446 -250H-320L-260 -190V-60L-180 -20",
    delay: "0s",
    bends: [
      [-320, -250],
      [-260, -190],
      [-260, -60],
    ],
    edge: [-200, -30],
  },
  {
    icon: Twitter,
    x: 470,
    y: -250,
    d: "M446 -250H320L260 -190V-60L180 -20",
    delay: "1.2s",
    bends: [
      [320, -250],
      [260, -190],
      [260, -60],
    ],
    edge: [200, -30],
  },
  {
    icon: Music,
    x: -470,
    y: 250,
    d: "M-446 250H-320L-260 190V60L-180 20",
    delay: "2.4s",
    bends: [
      [-320, 250],
      [-260, 190],
      [-260, 60],
    ],
    edge: [-200, 30],
  },
  {
    icon: Notebook,
    x: 470,
    y: 250,
    d: "M446 250H320L260 190V60L180 20",
    delay: "3.6s",
    bends: [
      [320, 250],
      [260, 190],
      [260, 60],
    ],
    edge: [200, 30],
  },
];

const Traces = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[700px] w-[1200px] -translate-x-1/2 -translate-y-1/2 xl:block"
  >
    <svg
      viewBox="-600 -350 1200 700"
      className="absolute inset-0 size-full overflow-visible"
    >
      {SOURCES.map(({ d, delay, bends, edge }) => (
        <g key={d} fill="none" strokeLinejoin="round">
          <path
            d={d}
            className="stroke-neutral-200 dark:stroke-neutral-800"
            strokeWidth="1.5"
          />
          {bends.map(([bx, by]) => (
            <circle
              key={`${bx}${by}`}
              cx={bx}
              cy={by}
              r="2.5"
              className="fill-neutral-300 dark:fill-neutral-700"
            />
          ))}
          <path
            d={d}
            pathLength={100}
            className="trace-pulse trace-glow stroke-blue-500/40"
            strokeWidth="7"
            strokeLinecap="round"
            style={{ animationDelay: delay }}
          />
          <path
            d={d}
            pathLength={100}
            className="trace-pulse stroke-blue-400"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ animationDelay: delay }}
          />
          <circle
            cx={edge[0]}
            cy={edge[1]}
            r="3.5"
            className="trace-arrive fill-blue-400"
            style={{ animationDelay: delay }}
          />
        </g>
      ))}
    </svg>
    {SOURCES.map(({ icon: Icon, x, y, delay }) => (
      <span
        key={`${x}${y}`}
        className="absolute flex size-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-muted-foreground dark:border-neutral-800 dark:bg-neutral-950"
        style={{ left: 600 + x - 24, top: 350 + y - 24 }}
      >
        <span
          className="trace-node absolute inset-0 rounded-xl"
          style={{ animationDelay: delay }}
        />
        <Icon className="size-5" />
      </span>
    ))}
  </div>
);

const iconInput =
  "h-9 border-neutral-200 bg-neutral-50 pl-8 text-xs md:text-xs dark:border-neutral-800 dark:bg-neutral-900";
const iconClass =
  "pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground";

export const Auth = ({ isSignup }: { isSignup: boolean }) => {
  const isMounted = useMounted();
  const router = useRouter();
  const session = useSession();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (session.data) {
      router.push("/dashboard");
    }
  }, [session.data, router]);

  const form = useForm<SignInInput | SignUpInput>({
    resolver: zodResolver(isSignup ? SignupSchema : SigninSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignUpInput) => {
      const { error } = await signUp.email({
        name: data.username,
        email: data.email,
        password: data.password,
      });
      if (error) {
        throw new Error(error.message);
      }
    },

    onSuccess: () => {
      router.push("/dashboard");
      toast.success("Signup successful!");
    },

    onError: (error) => {
      console.error("Signup error", error);
      toast.error(error.message || "Signup failed");
    },
  });

  const signinMutation = useMutation({
    mutationFn: async (data: SignInInput) => {
      const { error } = await signIn.email({
        email: data.email,
        password: data.password,
      });
      if (error) {
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast.success("Signin successful!");
      router.push("/dashboard");
    },

    onError: (error) => {
      toast.error("Signin failed!");
      console.error("Signin Failed", error);
    },
  });

  const pending = signupMutation.isPending || signinMutation.isPending;

  if (!isMounted) return null;

  const handleSubmit = (data: SignInInput | SignUpInput) => {
    if (isSignup) {
      signupMutation.mutate(data as SignUpInput);
    } else {
      signinMutation.mutate(data as SignInInput);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <Traces />
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-[400px] rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-none">
        <Link
          href="/"
          className="mx-auto block w-fit"
          aria-label="Coretex home"
        >
          <LogoMark size={40} />
        </Link>
        <h1 className="mt-4 text-center text-base font-semibold tracking-tight">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-center text-xs text-muted-foreground">
          {isSignup ? "Already have an account? " : "No account yet? "}
          <Link
            className="font-medium text-foreground underline underline-offset-4"
            href={isSignup ? "/signin" : "/signup"}
          >
            {isSignup ? "Sign in" : "Sign up"}
          </Link>
        </p>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="mt-5 space-y-2.5"
          >
            {isSignup && (
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Username</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className={iconClass} />
                        <Input
                          className={iconInput}
                          placeholder="Username"
                          autoComplete="name"
                          {...field}
                          required
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className={iconClass} />
                      <Input
                        className={iconInput}
                        placeholder="Email address"
                        type="email"
                        autoComplete="email"
                        {...field}
                        required
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className={iconClass} />
                      <Input
                        placeholder="Password"
                        className={`${iconInput} pr-9`}
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          isSignup ? "new-password" : "current-password"
                        }
                        {...field}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="size-3.5" />
                        ) : (
                          <Eye className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={pending}
              className="h-9 w-full bg-neutral-950 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {pending && <Loader2 className="animate-spin" />}
              {isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>
        </Form>

        <div className="my-5 flex items-center gap-3 text-[0.625rem] uppercase tracking-wider text-muted-foreground">
          <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
          or
          <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-9 border-neutral-200 bg-transparent text-xs font-medium hover:bg-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
            onClick={() =>
              signIn.social({ provider: "google", callbackURL: "/dashboard" })
            }
          >
            <GoogleIcon />
            Google
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-9 border-neutral-200 bg-transparent text-xs font-medium hover:bg-neutral-100 dark:border-neutral-800 dark:bg-transparent dark:hover:bg-neutral-900"
            onClick={() =>
              signIn.social({ provider: "github", callbackURL: "/dashboard" })
            }
          >
            <Github />
            GitHub
          </Button>
        </div>
      </div>
    </div>
  );
};
