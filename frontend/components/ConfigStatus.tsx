'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { checkConfigHealth } from '@/lib/configHealth';

export function ConfigStatus() {
  const config = checkConfigHealth();

  if (config.isConfigured) {
    return null; // Don't show anything if configured
  }

  return (
    <div className="fixed top-4 left-4 right-4 max-w-md z-50">
      <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 backdrop-blur-sm">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-600 text-sm mb-2">
              ⚠️ Configuration Incomplete
            </p>
            <div className="text-red-600/90 text-xs space-y-1">
              <p>Missing required frontend environment variables:</p>
              <ul className="list-disc list-inside ml-1">
                {config.missingAddresses.map((addr) => (
                  <li key={addr}>{addr}</li>
                ))}
              </ul>
              <p className="mt-2 text-red-600">
                For local development: set these in frontend/.env.local. For Vercel: set these in Project Settings -&gt; Environment Variables and redeploy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
