"""A very small in-memory rate limiter."""

import threading
import time


class RateLimiter:
    """Allow at most `limit` attempts per `window` seconds for each key."""

    def __init__(self, limit=5, window=60):
        self.limit = limit
        self.window = window
        self.attempts = {}  # key -> list of times of recent attempts
        self.lock = threading.Lock()  # requests can run at the same time

    def allow(self, key):
        now = time.monotonic()
        with self.lock:
            # Keep only the attempts that are still inside the time window.
            recent = [t for t in self.attempts.get(key, []) if now - t < self.window]
            allowed = len(recent) < self.limit
            if allowed:
                recent.append(now)
            self.attempts[key] = recent
            return allowed
