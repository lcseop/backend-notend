package com.startpath.inventory.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory_items", uniqueConstraints = @UniqueConstraint(columnNames = {"profile_id", "slot_order"}))
public class InventoryItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "profile_id") private Profile profile;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private ItemType type;
    @Column(nullable = false, length = 40) private String title;
    @Column(nullable = false, length = 60) private String icon;
    @Column(nullable = false) private int enhancement;
    @Column(nullable = false, columnDefinition = "text") private String content;
    @Column(name = "slot_order", nullable = false) private int slotOrder;
    protected InventoryItem() {}
    public InventoryItem(ItemType type, String title, String icon, int enhancement, String content, int slotOrder) {
        this.type = type; this.title = title; this.icon = icon; this.enhancement = enhancement; this.content = content; this.slotOrder = slotOrder;
    }
    public void attach(Profile profile) { this.profile = profile; }
    public Long getId() { return id; }
    public ItemType getType() { return type; }
    public String getTitle() { return title; }
    public String getIcon() { return icon; }
    public int getEnhancement() { return enhancement; }
    public String getContent() { return content; }
    public int getSlotOrder() { return slotOrder; }
}
