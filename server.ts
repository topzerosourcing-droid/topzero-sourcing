/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load env variables
dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// Initialize Google GenAI
let ai: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }
    ai = new GoogleGenAI({ apiKey: key });
  }
  return ai;
}

// ==========================================
// API Endpoints
// ==========================================

/**
 * Endpoint to analyze an RFQ's specifications and compliance risks using Gemini.
 */
app.post('/api/analyze-rfq', async (req, res) => {
  const { title, category, description, quantity, unit, targetPrice, complianceRequirements } = req.body;

  try {
    const client = getAiClient();
    const prompt = `
      You are an expert global supply chain and procurement consultant.
      Analyze the following Request for Quote (RFQ) details and provide a risk analysis, verification checklist, and strategic recommendations.

      RFQ Details:
      - Title: ${title}
      - Category: ${category}
      - Description: ${description}
      - Target Quantity: ${quantity} ${unit}
      - Target Price: $${targetPrice} per unit
      - Specified Compliance/Quality Requirements: ${(complianceRequirements || []).join(', ') || 'None specified'}

      Return a JSON object matching this structure exactly:
      {
        "riskScore": "low" | "medium" | "high",
        "riskExplanation": "A short summary explaining the primary manufacturing and shipment risks.",
        "complianceChecklist": [
          {
            "requirement": "Name of check (e.g., CE Certification, ISO 9001 compliance, lead testing)",
            "passed": true/false (true if common/standard for this category, false if needs active verification),
            "note": "Brief explanation of how the buyer can verify this."
          }
        ],
        "sourcingTips": [
          "Tip 1 on identifying high-quality suppliers for this category.",
          "Tip 2 on pricing negotiation or material selection."
        ]
      }
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('Gemini RFQ analysis failed:', error);
    res.status(500).json({
      error: 'Failed to analyze RFQ using AI.',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

/**
 * Endpoint to compare multiple supplier quotes side-by-side using Gemini.
 */
app.post('/api/compare-bids', async (req, res) => {
  const { rfq, quotes } = req.body;

  try {
    const client = getAiClient();
    const prompt = `
      You are an expert supply chain risk auditor.
      Compare the following quotes for the RFQ: "${rfq.title}" (Quantity: ${rfq.quantity}, Target Price: $${rfq.targetPrice}).

      Quotes submitted:
      ${JSON.stringify(quotes, null, 2)}

      For each quote, evaluate:
      1. Sourcing suitability score (0 - 100)
      2. Advantages
      3. Supply-chain risks (lead times, capacity, realistic margins)
      4. A final recommendation verdict.

      Return a JSON array of objects, ordered with the same indexes or identifiers matching each quote ID, with this structure:
      [
        {
          "quoteId": "ID of the evaluated quote",
          "score": 85,
          "advantages": ["Advantage 1", "Advantage 2"],
          "risks": ["Risk 1", "Risk 2"],
          "verdict": "A concise expert recommendation on whether to award this supplier the contract."
        }
      ]
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '[]';
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('Gemini quote comparison failed:', error);
    res.status(500).json({
      error: 'Failed to perform side-by-side comparison using AI.',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// ==========================================
// Frontend Middleware and Build Setup
// ==========================================

async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Mounting Vite dev server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production serving static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TopZero Sourcing Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
