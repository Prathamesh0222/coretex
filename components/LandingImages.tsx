"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const CLOUDINARY = "https://res.cloudinary.com/ddsyzx9hf/image/upload";
const cdn = (path: string) => `${CLOUDINARY}/f_auto,q_95/${path}`;

const BACK_LIGHT = cdn("v1765025572/sample_coretex1_light_cxiby0.png");
const BACK_DARK = cdn("v1765025573/sample_coretex1_dark_t3tbkn.png");
const FRONT_LIGHT = cdn("v1765025573/sample_coretex_light_gcoab6.png");
const FRONT_DARK = cdn("v1765025573/sample_coretex_dark_csbzwo.png");

const TILT = { transform: "rotateY(20deg) rotateX(40deg) rotateZ(-20deg)" };

const ThemedImage = ({
  light,
  dark,
  className,
  onLoad,
}: {
  light: string;
  dark: string;
  className: string;
  onLoad: () => void;
}) => (
  <>
    <Image
      alt="Coretex Dashboard Preview"
      src={light}
      height={1080}
      width={1920}
      unoptimized
      className={`${className} dark:hidden`}
      style={TILT}
      onLoad={onLoad}
    />
    <Image
      alt="Coretex Dashboard Preview"
      src={dark}
      height={1080}
      width={1920}
      unoptimized
      className={`${className} hidden dark:block`}
      style={TILT}
      onLoad={onLoad}
    />
  </>
);

export const LandingImages = () => {
  const [backLoaded, setBackLoaded] = useState(false);
  const [frontLoaded, setFrontLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBackLoaded(true);
      setFrontLoaded(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative">
      <div className="absolute inset-x-0 bottom-0 h-40 md:h-100 w-full mask-t-from-10% bg-background z-50 " />
      <div className="relative min-h-72 sm:min-h-80 md:min-h-100 lg:min-h-140 pt-20 perspective-distant translate-x-10 md:translate-x-25 -translate-y-30">
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={backLoaded ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="perspective-[4000px] -translate-y-10 will-change-transform"
        >
          <ThemedImage
            light={BACK_LIGHT}
            dark={BACK_DARK}
            className="rounded-lg border mask-r-from-50% mask-b-from-50% shadow-2xl"
            onLoad={() => setBackLoaded(true)}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={frontLoaded ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.3, delay: 0.2, ease: "easeInOut" }}
          className="perspective-[4000px] md:-translate-y-10 absolute inset-0 will-change-transform"
        >
          <ThemedImage
            light={FRONT_LIGHT}
            dark={FRONT_DARK}
            className="rounded-lg mask-r-from-70% mask-b-from-70% shadow-2xl"
            onLoad={() => setFrontLoaded(true)}
          />
        </motion.div>
      </div>
    </div>
  );
};
