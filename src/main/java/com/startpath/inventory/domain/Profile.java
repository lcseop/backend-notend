package com.startpath.inventory.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "profiles")
public class Profile {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "member_id", unique = true) private Member member;
    @Column(nullable = false, length = 30) private String name;
    @Column(nullable = false, length = 30) private String characterKey;
    @Column(nullable = false) private int grade = 1;
    @Column(columnDefinition = "text") private String goals = "";
    @Column(nullable = false) private Instant updatedAt = Instant.now();
    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("slotOrder asc") private List<InventoryItem> items = new ArrayList<>();
    protected Profile() {}
    public Profile(Member member, String name, String characterKey) { this.member = member; this.name = name; this.characterKey = characterKey; }
    public void update(String name, String characterKey, Integer grade, String goals) {
        if (name != null) this.name = name;
        if (characterKey != null) this.characterKey = characterKey;
        if (grade != null) this.grade = grade;
        if (goals != null) this.goals = goals;
        this.updatedAt = Instant.now();
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCharacterKey() { return characterKey; }
    public int getGrade() { return grade; }
    public String getGoals() { return goals; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<InventoryItem> getItems() { return items; }
    public void replaceItems(List<InventoryItem> replacements) { items.clear(); replacements.forEach(item -> { item.attach(this); items.add(item); }); updatedAt = Instant.now(); }
}
