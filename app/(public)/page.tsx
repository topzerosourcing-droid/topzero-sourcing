/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React from "react";
import { LandingPage } from "../../src/components/public/LandingPage";

export default function NextPublicPage() {
  // Mock interactions for Next.js App Router context
  const handleStartRFQ = () => {
    console.log("Redirecting/triggering RFQ workflow...");
  };

  const handleLogin = () => {
    console.log("Redirecting to login portal...");
  };

  return (
    <LandingPage 
      onStartRFQ={handleStartRFQ} 
      onLogin={handleLogin} 
    />
  );
}
