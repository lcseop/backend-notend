package com.startpath.inventory.domain;

import org.junit.jupiter.api.Test;

import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

class LevelPolicyTests {
    @Test
    void calculatesSpecBonusAndFinalLevelsWithBounds() {
        assertThat(LevelPolicy.specLevel(IntStream.of(2, 3, 4))).isEqualTo(10);
        assertThat(LevelPolicy.specLevel(IntStream.of(99, 99))).isEqualTo(99);
        assertThat(LevelPolicy.questBonusLevel(299)).isEqualTo(2);
        assertThat(LevelPolicy.finalLevel(98, 200)).isEqualTo(99);
    }
}
