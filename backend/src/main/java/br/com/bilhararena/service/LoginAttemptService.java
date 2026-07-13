package br.com.bilhararena.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate limiter for login attempts.
 * 
 * After MAX_ATTEMPTS failed attempts, the IP/email is blocked
 * for BLOCK_DURATION_MS milliseconds.
 * 
 * Uses in-memory storage (ConcurrentHashMap).
 * In production with multiple instances, replace with Redis.
 */
@Service
public class LoginAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long BLOCK_DURATION_MS = 15 * 60 * 1000L; // 15 minutos

    // email -> { attempts, firstAttemptTime }
    private final Map<String, AttemptEntry> attemptsCache = new ConcurrentHashMap<>();

    /**
     * Record a failed login attempt for the given email.
     */
    public void loginFailed(String email) {
        if (email == null) return;

        AttemptEntry entry = attemptsCache.compute(email, (key, existing) -> {
            long now = System.currentTimeMillis();
            if (existing == null || isBlockExpired(existing, now)) {
                return new AttemptEntry(1, now);
            }
            existing.attempts++;
            return existing;
        });
    }

    /**
     * Check if the given email is currently blocked.
     */
    public boolean isBlocked(String email) {
        if (email == null) return false;

        AttemptEntry entry = attemptsCache.get(email);
        if (entry == null) return false;

        long now = System.currentTimeMillis();
        if (isBlockExpired(entry, now)) {
            attemptsCache.remove(email);
            return false;
        }

        return entry.attempts >= MAX_ATTEMPTS;
    }

    /**
     * Get remaining block time in seconds.
     */
    public long getRemainingBlockSeconds(String email) {
        if (email == null) return 0;

        AttemptEntry entry = attemptsCache.get(email);
        if (entry == null || entry.attempts < MAX_ATTEMPTS) return 0;

        long now = System.currentTimeMillis();
        long elapsed = now - entry.firstAttemptTime;
        long remaining = BLOCK_DURATION_MS - elapsed;

        return Math.max(0, remaining / 1000);
    }

    /**
     * Reset attempts on successful login.
     */
    public void loginSucceeded(String email) {
        if (email != null) {
            attemptsCache.remove(email);
        }
    }

    private boolean isBlockExpired(AttemptEntry entry, long now) {
        return (now - entry.firstAttemptTime) >= BLOCK_DURATION_MS;
    }

    private static class AttemptEntry {
        int attempts;
        long firstAttemptTime;

        AttemptEntry(int attempts, long firstAttemptTime) {
            this.attempts = attempts;
            this.firstAttemptTime = firstAttemptTime;
        }
    }
}
