'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Lock, Share2 } from 'lucide-react';
import Link from 'next/link';

export function Hero() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-background pt-20 pb-12 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Logo/Brand */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-block mb-6">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">⚡</span>
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-text mb-4">
            Relix
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Programmable Payout Infrastructure for Web3
          </p>
        </motion.div>

        {/* Main tagline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-16 space-y-6"
        >
          <p className="text-lg text-text-secondary max-w-3xl mx-auto leading-relaxed">
            Transform crypto transfers from <span className="text-error">"send and pray"</span> to{' '}
            <span className="gradient-text font-semibold">programmable payouts with recovery</span>.
            <br />
            Non-custodial claim links. Smart contract escrow. Real security.
          </p>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/app">
              <button className="btn-primary flex items-center gap-2 group">
                <span>Create Claim Now</span>
                <TrendingUp className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
              </button>
            </Link>
            <Link href="#features">
              <button className="btn-secondary flex items-center gap-2">
                <span>Learn More</span>
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          id="features"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20"
        >
          {[
            {
              icon: Lock,
              title: 'Non-Custodial',
              description: 'Your funds stay in a smart contract escrow until claimed',
            },
            {
              icon: Share2,
              title: 'Shareable Links',
              description: 'Generate secure claim links to share with recipients',
            },
            {
              icon: TrendingUp,
              title: 'Recovery Control',
              description: 'Reclaim funds after expiry or cancel anytime',
            },
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                className="card"
              >
                <Icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-text mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary text-sm">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-20 glass p-8 rounded-2xl"
        >
          <h2 className="text-2xl font-bold text-text mb-8 text-center">
            How Relix Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { num: '1', title: 'Create Claim', desc: 'Lock funds with expiry & optional recipient' },
              { num: '2', title: 'Share Link', desc: 'Generate and send secure claim URL' },
              { num: '3', title: 'Recipient Claims', desc: 'They open link and claim funds in 1 click' },
              { num: '4', title: 'Get Refund', desc: 'Reclaim funds after expiry if unclaimed' },
            ].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold mb-3 mx-auto">
                  {step.num}
                </div>
                <h4 className="font-semibold text-text mb-1">{step.title}</h4>
                <p className="text-sm text-text-secondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
