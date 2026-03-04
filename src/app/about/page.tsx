export default function AboutPage() {
  return (
    <div className="flex flex-col gap-6 py-4 max-w-sm mx-auto">
      <div className="text-center">
        <div className="text-5xl mb-3">🪨</div>
        <h1 className="text-2xl font-bold text-amber-400">Pet Rock</h1>
        <p className="text-stone-400 text-sm mt-1">Your digital companion for life</p>
      </div>

      <div className="space-y-4">
        <Section title="How to Play">
          <ul className="list-disc list-inside space-y-1 text-stone-300 text-sm">
            <li>Name your rock and adopt it as your pet</li>
            <li>Water, feed, and play with your rock to keep it happy</li>
            <li>Each action has a 5-second cooldown</li>
            <li>Stats decay over time — don't forget your rock!</li>
          </ul>
        </Section>

        <Section title="Earning Coins">
          <ul className="list-disc list-inside space-y-1 text-stone-300 text-sm">
            <li>+1 coin for each action (water/snack/play)</li>
            <li>Claim your Daily Gift once per day</li>
            <li>Complete daily & weekly quests for big rewards</li>
            <li>Unlock badges to earn bonus coins</li>
          </ul>
        </Section>

        <Section title="Rarities">
          <div className="space-y-1 text-sm">
            {[
              { name: "Common", color: "#9ca3af" },
              { name: "Uncommon", color: "#22c55e" },
              { name: "Rare", color: "#3b82f6" },
              { name: "Epic", color: "#a855f7" },
              { name: "Legendary", color: "#f59e0b" },
            ].map((r) => (
              <div key={r.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                <span style={{ color: r.color }} className="font-medium">{r.name}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Content Updates">
          <p className="text-stone-300 text-sm">
            All items, backgrounds, quests, and badges are loaded from a live JSON file.
            Seasonal events (Halloween, Winter, etc.) are time-limited and only appear during
            their event window.
          </p>
        </Section>

        <Section title="Your Data">
          <p className="text-stone-300 text-sm">
            All game data is stored locally in your browser. No account needed.
            Clearing your browser data will reset your progress.
          </p>
        </Section>
      </div>

      <div className="text-center text-stone-600 text-xs mt-4">
        Pet Rock MVP — Built with Next.js, Zustand & ❤️
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-stone-800 rounded-xl p-4 border border-stone-700">
      <h2 className="text-sm font-bold text-amber-400 mb-2">{title}</h2>
      {children}
    </div>
  );
}
