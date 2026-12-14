// GearItem Entity: Maps to the gear_items table

package io.github.devarshi_ap.baseweight_api.gear;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table (name="gear_items")
public class GearItem {
    // fields: uuid id, uuid user_id, bigint slot_id, text name, integer unit_weight_g, integer quantity, text photo_url, timestamptz created_at, timestamptz updated_at
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name="user_id", nullable=false)
    private UUID userId;

    @Column(name="slot_id", nullable=false)
    private Long slotId;

    @Column(name="name", nullable=false)
    private String name;

    @Column(name="unit_weight_g", nullable=false)
    private int unitWeightG;

    @Column(name="quantity", nullable=false)
    private int quantity;

    @Column(name="photo_url", nullable=true)
    private String photoUrl;

    @CreationTimestamp
    @Column(name="created_at", nullable=false, updatable=false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // 1. Required no-argument constructor for JPA
    protected GearItem() {
    }

    // 2. Constructor for creating new instances in your application
    public GearItem(UUID userId, Long slotId, String name, int unitWeightG, int quantity, String photoUrl) {
        this.userId = userId;
        this.slotId = slotId;
        this.name = name;
        this.unitWeightG = unitWeightG;
        this.quantity = quantity;
        this.photoUrl = photoUrl;
    }

    // 3. Getters & Setters
    public UUID getId() { return this.id; }

    public UUID getUserId() { return this.userId; }

    public Long getSlotId() { return this.slotId; }
    public void setSlotId(Long slotId) { this.slotId = slotId; }
    
    public String getName() { return this.name; }
    public void setName(String name) { this.name = name; }

    public int getUnitWeightG() { return this.unitWeightG; }
    public void setUnitWeightG(int unitWeightG) { this.unitWeightG = unitWeightG; }

    public int getQuantity() { return this.quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public int getTotalWeightG() { return this.unitWeightG * this.quantity; }

    public String getPhotoUrl() { return this.photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public Instant getCreatedAt() { return this.createdAt; }

    public Instant getUpdatedAt() { return this.updatedAt; }
}