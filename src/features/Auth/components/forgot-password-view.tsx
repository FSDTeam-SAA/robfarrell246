"use client";

import React from "react";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { useForgotPassword } from "../hooks/use-forgot-password";

export function ForgotPasswordView() {
  const { email, setEmail, isLoading, handleSubmit, handleGoBack } =
    useForgotPassword();

  return (
    <div className="w-full max-w-[640px] p-6 sm:p-10 md:p-12 bg-bg-surface rounded-lg outline outline-2 outline-offset-[-2px] outline-text-disabled flex flex-col justify-center items-center gap-8 shadow-xl overflow-hidden my-8">
      <div className="self-stretch inline-flex justify-start items-center gap-2">
        <button
          type="button"
          onClick={handleGoBack}
          className="size-8 p-1 rounded-full outline outline-1 outline-offset-[-1px] outline-text-secondary flex justify-center items-center hover:bg-slate-100 transition cursor-pointer shrink-0"
          aria-label="Go back"
        >
          <ChevronLeft className="size-4 text-text-secondary" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={handleGoBack}
          className="justify-start text-text-secondary text-base font-medium font-['Montserrat'] hover:text-slate-800 transition cursor-pointer"
        >
          Go Back
        </button>
      </div>

      <div className="w-full max-w-sm flex items-center justify-center py-1">
        <Image
          src="/assets/images/logo.png"
          alt="Vision Before Lease"
          width={280}
          height={55}
          priority
          className="h-auto w-[240px] sm:w-[280px]"
        />
      </div>

      <div className="self-stretch flex flex-col justify-start items-center gap-3 text-center">
        <h1 className="self-stretch text-text-primary text-2xl font-semibold font-['Montserrat'] tracking-wide">
          FORGOT PASSWORD?
        </h1>
        <p className="self-stretch text-slate-500 text-base font-medium font-['Montserrat'] leading-relaxed">
          Enter the email linked to your account and we&apos;ll send you a 6-digit verification code.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="self-stretch flex flex-col justify-start items-start gap-5">
        <div className="self-stretch flex flex-col justify-start items-start gap-2">
          <label className="self-stretch justify-start text-text-primary text-base font-normal font-['Montserrat']">
            WORK EMAIL
          </label>
          <div className="self-stretch p-3.5 bg-bg-surface rounded-sm outline outline-1 outline-offset-[-1px] outline-text-tertiary focus-within:outline-[#2563eb] focus-within:outline-2 transition">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full bg-transparent text-text-primary text-sm font-medium font-['Montserrat'] placeholder:text-text-disabled outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="self-stretch px-8 py-4 bg-text-brand hover:bg-blue-700 active:bg-blue-800 rounded-xs inline-flex justify-center items-center gap-2.5 transition text-bg-canvas text-base font-medium font-['Montserrat'] shadow-xs cursor-pointer disabled:opacity-60 mt-3"
        >
          <span>{isLoading ? "Sending Code..." : "SEND VERIFICATION CODE"}</span>
        </button>
      </form>
    </div>
  );
}
