"use client";

import { motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";

export function InvitationMotion() {
  useEffect(() => {
    const curtain = document.querySelector(".opening-stage");
    const targets = document.querySelectorAll(
      "[data-text-motion]:not([data-text-revealed], .stage-content *)",
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === curtain) {
            curtain.toggleAttribute(
              "data-curtain-visible",
              entry.isIntersecting,
            );
            continue;
          }
          if (!entry.isIntersecting) continue;

          entry.target.setAttribute("data-text-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 24px 20px" },
    );

    if (curtain) observer.observe(curtain);
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      curtain?.removeAttribute("data-curtain-visible");
    };
  }, []);

  return null;
}

export function ScrollReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={`scroll-reveal ${className}`}
      initial={false}
      whileInView={{ y: [18, 0] }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
