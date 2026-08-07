package com.startpath.inventory.domain;

import java.util.stream.IntStream;

/** Central policy for calculating character levels. */
public final class LevelPolicy {
    public static final int MAX_LEVEL = 99;
    public static final int EXPERIENCE_PER_BONUS_LEVEL = 100;

    private LevelPolicy() {}

    public static int specLevel(IntStream enhancements) {
        long total = enhancements.asLongStream().sum();
        return (int) Math.min(MAX_LEVEL, Math.max(1, total + 1));
    }

    public static int questBonusLevel(int experience) {
        return Math.max(0, experience) / EXPERIENCE_PER_BONUS_LEVEL;
    }

    public static int finalLevel(int specLevel, int questExperience) {
        return Math.min(MAX_LEVEL, Math.max(1, specLevel) + questBonusLevel(questExperience));
    }
}
