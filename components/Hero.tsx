"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { ArrowRight } from "lucide-react";
import { LandingImages } from "./LandingImages";
import { motion } from "motion/react";

export const Hero = () => {
  return (
    <div className="border-b border-border/50">
      <div className="max-w-6xl mx-auto border-x border-border/50 pt-10 md:pt-20 lg:pt-32 relative overflow-hidden h-screen flex flex-col justify-center items-start">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="space-y-6 relative z-10 mb-40 md:mb-20 flex flex-col items-start w-full mt-20 mx-8 md:mt-60"
        >
          <h1 className="text-2xl md:text-5xl font-bold">
            Expand your mind. <br /> Organize your world.
          </h1>
          <p className="text-muted-foreground md:text-base text-xs leading-relaxed">
            Coretex lets you save videos, tweets, playlist <br /> and notes in
            one place and keeping your ideas <br /> organized and accessible.
          </p>
          <Button
            asChild
            className="rounded-full font-medium hover:scale-105 transition-transform duration-300 cursor-pointer"
          >
            <Link href="/signup">
              Get Started <ArrowRight size={16} className="ml-2" />
            </Link>
          </Button>
        </motion.div>
        <LandingImages />
      </div>
    </div>
  );
};
