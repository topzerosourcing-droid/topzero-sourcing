/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export const metadata = {
  title: "TopZero Sourcing - Your Trusted Global Sourcing Partner",
  description: "Connecting international buyers with verified manufacturers worldwide. Streamline procurement and minimize supply-chain risk.",
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 scroll-smooth selection:bg-blue-600 selection:text-white">
      {/* 
        This Next.js layout structure mirrors the design pattern and elements requested.
        In the Vite container preview, the corresponding React components are utilized 
        directly inside src/components/public/LandingPage.tsx to ensure a 100% interactive, 
        fully validated experience.
      */}
      <main className="flex-grow">{children}</main>
    </div>
  );
}
