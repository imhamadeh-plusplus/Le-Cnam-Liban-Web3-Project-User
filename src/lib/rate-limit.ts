const globalForRateLimit = globalThis as unknown as {
  cooldownStore?: Map<string, number>;
};

const cooldownStore =
  globalForRateLimit.cooldownStore ?? new Map<string, number>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.cooldownStore = cooldownStore;
}

export function checkCooldown(key: string, cooldownMs: number): number {
  const now = Date.now();
  const expiresAt = cooldownStore.get(key) ?? 0;

  if (now < expiresAt) {
    return Math.ceil((expiresAt - now) / 1000);
  }

  cooldownStore.set(key, now + cooldownMs);

  if (cooldownStore.size > 500) {
    for (const [k, exp] of cooldownStore.entries()) {
      if (exp <= now) cooldownStore.delete(k);
    }
  }

  return 0;
}
