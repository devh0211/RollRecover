import { motion } from 'framer-motion';

// Minimal ship-with-a-gap illustration for the rolled-cargo alert.
export default function ShipHoldGraphic({ rolled = 1 }: { rolled?: number }) {
  const slots = [0, 1, 2, 3, 4, 5, 6];
  const gapSlots = new Set(slots.slice(0, Math.max(1, Math.min(3, rolled))));

  return (
    <svg viewBox="0 0 260 96" className="w-full max-w-[280px]" aria-hidden="true">
      {/* containers */}
      {slots.map((i) => {
        const x = 22 + i * 31;
        const isGap = gapSlots.has(i);
        return isGap ? (
          <motion.rect
            key={i}
            x={x}
            y={22}
            width={24}
            height={22}
            rx={5}
            fill="none"
            stroke="#d97706"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.2 }}
          />
        ) : (
          <rect key={i} x={x} y={22} width={24} height={22} rx={5} fill="#15171c" opacity={0.86} />
        );
      })}
      {/* hull */}
      <path d="M8 58 H252 L230 82 H36 Z" fill="#4f46e5" opacity="0.92" />
      <path d="M20 64 H240" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      {/* water */}
      <motion.path
        d="M6 90 Q 32 84 58 90 T 110 90 T 162 90 T 214 90 T 256 90"
        fill="none"
        stroke="#c7c5be"
        strokeWidth="2"
        strokeLinecap="round"
        animate={{ x: [0, 8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}
