"use client";

import { Moon, Sun } from "lucide-react";
import { LogoMark } from "./CortexLogo";
import { Button } from "./ui/button";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/useMounted";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const spring = { type: "spring", stiffness: 260, damping: 30 } as const;

export const LandingNavbar = () => {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  if (!mounted) {
    return null;
  }

  return (
    <motion.div
      initial={false}
      animate={{
        paddingTop: scrolled ? 12 : 0,
        paddingLeft: scrolled ? 16 : 0,
        paddingRight: scrolled ? 16 : 0,
      }}
      transition={spring}
      className="sticky top-0 z-50 w-full"
    >
      <motion.div
        initial={false}
        animate={{ opacity: scrolled ? 0 : 1 }}
        transition={spring}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border/50"
      />
      <motion.div
        initial={false}
        animate={{
          maxWidth: scrolled ? 768 : 1152,
          paddingTop: scrolled ? 10 : 16,
          paddingBottom: scrolled ? 10 : 16,
          paddingLeft: 16,
          paddingRight: 16,
        }}
        transition={spring}
        className="relative mx-auto w-full"
      >
        <motion.div
          initial={false}
          animate={{ opacity: scrolled ? 0 : 1 }}
          transition={spring}
          className="pointer-events-none absolute inset-0 border-x border-border/50"
        />
        <motion.div
          initial={false}
          animate={{ opacity: scrolled ? 1 : 0 }}
          transition={spring}
          className="pointer-events-none absolute inset-0 -z-10 rounded-2xl border border-border bg-background/70 shadow-lg backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="flex justify-between items-center w-full"
        >
          <Link href="/" className="flex gap-3 items-center group">
            <LogoMark
              size={38}
              className="group-hover:shadow-blue-500/50 group-hover:scale-105"
            />
            <h1 className="text-base font-semibold tracking-tight">
              Core<span className="text-blue-500">tex</span>
            </h1>
          </Link>
          <div className="gap-2 md:gap-0 md:space-x-4 items-center flex">
            <Button variant={"ghost"} onClick={() => handleTheme()}>
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <Button
              variant="outline"
              className="text-xs cursor-pointer font-semibold"
              onClick={() => {
                router.push("/signin");
              }}
            >
              Login
            </Button>
            <Button
              variant="default"
              className="text-xs cursor-pointer font-semibold"
              onClick={() => {
                router.push("/signup");
              }}
            >
              Sign up
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
