"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Layers,
  Network,
  PackageCheck,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { StoryAssembly3D } from "@/components/StoryAssembly3D";
import { Button } from "@/components/ui/Button";

export function HomeStorySections() {
  const problemRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: problemProgress } = useScroll({
    target: problemRef,
    offset: ["start end", "end start"],
  });
  const problemY = useTransform(problemProgress, [0, 1], [36, -36]);

  const solutionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: solutionProgress } = useScroll({
    target: solutionRef,
    offset: ["start end", "end start"],
  });
  const solutionY = useTransform(solutionProgress, [0, 1], [32, -32]);

  const steps = [
    {
      num: "01",
      title: "Discover",
      desc: "Find verified industrial spare parts from nearby suppliers.",
      icon: Search,
      detail: "Part code, spec & cross-brand matching across MIDC",
    },
    {
      num: "02",
      title: "Connect",
      desc: "Compare availability, prices, and supplier information.",
      icon: Network,
      detail: "Live stock counts, trust scores & zone proximity",
    },
    {
      num: "03",
      title: "Dispatch",
      desc: "Connect with suppliers and arrange faster procurement.",
      icon: PackageCheck,
      detail: "Instant Gate Pass OTP & minute-level ETA tracking",
    },
  ];

  const pillars = [
    {
      title: "Verified Industrial Suppliers",
      desc: "Every mill store and distributor is vetted with live on-time dispatch metrics across Hingna, Butibori, and MIHAN.",
      icon: ShieldCheck,
    },
    {
      title: "Real-Time Spare Parts Availability",
      desc: "Live unit quantities and instant stock locking eliminate guesswork and prevent wasted plant downtime.",
      icon: Layers,
    },
    {
      title: "Faster Local Procurement",
      desc: "Source bearings, sensors, contactors, and pneumatics minutes away instead of waiting days for outstation shipping.",
      icon: Clock,
    },
    {
      title: "Buyer and Seller Connectivity",
      desc: "Broadcast urgent part requirements directly to local suppliers and receive verified quotes in one unified workflow.",
      icon: Zap,
    },
  ];

  return (
    <div className="space-y-24 py-16 sm:space-y-32 sm:py-24">
      {/* SECTION 1 — THE PROBLEM */}
      <section
        ref={problemRef}
        className="grid items-center gap-10 rounded-2xl border border-white/[0.06] bg-[#121826]/65 p-6 sm:p-10 lg:grid-cols-12 lg:p-14"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="space-y-5 lg:col-span-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9aa7bb]">
            01 · The Problem
          </p>
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#f1f5f9] sm:text-4xl lg:leading-[1.12]">
            Industrial Procurement Shouldn&apos;t Slow You Down.
          </h2>
          <p className="text-sm leading-relaxed text-[#9aa7bb] sm:text-base">
            Finding the right industrial spare part shouldn&apos;t require
            endless calls, searching, and waiting.
          </p>
        </motion.div>

        <motion.div
          style={{ y: problemY }}
          className="flex items-center justify-center lg:col-span-7"
        >
          <div className="h-[280px] w-full max-w-[560px] sm:h-[340px]">
            <StoryAssembly3D mode="scattered" className="h-full w-full" />
          </div>
        </motion.div>
      </section>

      {/* SECTION 2 — THE LINEUP SOLUTION */}
      <section
        ref={solutionRef}
        className="grid items-center gap-10 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#121826] to-[#0e131e] p-6 sm:p-10 lg:grid-cols-12 lg:p-14"
      >
        <motion.div
          style={{ y: solutionY }}
          className="order-2 flex items-center justify-center lg:order-1 lg:col-span-7"
        >
          <div className="h-[300px] w-full max-w-[560px] sm:h-[360px]">
            <StoryAssembly3D mode="assembled" className="h-full w-full" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="order-1 space-y-5 lg:order-2 lg:col-span-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5a524]">
            02 · The LineUp Network
          </p>
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#f1f5f9] sm:text-4xl lg:leading-[1.12]">
            Everything Your Industry Needs. One Network.
          </h2>
          <p className="text-sm leading-relaxed text-[#9aa7bb] sm:text-base">
            Precision ball bearings, hex bolts, spur gears, compression springs,
            sensors, mechanical couplings, and washers — unified in one live
            industrial inventory.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              "Ball Bearings",
              "Spur Gears",
              "Hex Bolts",
              "Springs",
              "Sensors",
              "Couplings",
              "Washers",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/[0.06] bg-[#1a2233] px-3 py-1 text-xs font-medium text-[#9aa7bb]"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* SECTION 3 — HOW LINEUP WORKS */}
      <section className="space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl space-y-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9aa7bb]">
            03 · Workflow
          </p>
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#f1f5f9] sm:text-4xl">
            From Discovery to Dispatch.
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#121826] p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="mono text-xs font-semibold text-[#f5a524]">
                      {step.num}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1a2233] text-[#f1f5f9]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#f1f5f9]">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#9aa7bb]">
                    {step.desc}
                  </p>
                </div>
                <p className="mt-6 border-t border-white/[0.06] pt-4 text-xs text-[#9aa7bb]">
                  {step.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4 — BUILT FOR INDUSTRY */}
      <section className="space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl space-y-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9aa7bb]">
            04 · Built For Industry
          </p>
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#f1f5f9] sm:text-4xl">
            Designed Around the Way Industry Works.
          </h2>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="flex gap-4 rounded-2xl border border-white/[0.06] bg-[#121826] p-6"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1a2233] text-[#f1f5f9]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#f1f5f9]">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#9aa7bb]">
                    {p.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5 — FINAL CALL TO ACTION */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#121826] via-[#0e131e] to-[#1a2233] px-6 py-14 text-center sm:px-12 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="blueprint-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-5">
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-[#f1f5f9] sm:text-4xl">
            Your Next Spare Part Is Closer Than You Think.
          </h2>
          <p className="text-sm text-[#9aa7bb] sm:text-base">
            Join the growing industrial network across Nagpur MIDC.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/marketplace">
              <Button type="button" variant="primary" size="lg">
                Explore Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button type="button" variant="secondary" size="lg">
                Join LineUp
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
