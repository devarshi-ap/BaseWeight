// Slot Entity: Maps to the slots table

package io.github.devarshi_ap.baseweight_api.catalog;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity 
@Table (name="slots")
public class Slot {
    // fields: long id, long system_id, uuid user_id, text name, bool is_core, bool is_active
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "system_id")
    private SystemEntity system;

    @Column(name="user_id", nullable=true)
    private UUID userId;

    @Column(name="name", nullable=false)
    private String name;

    @Column(name="is_core", nullable=false)
    private boolean isCore;

    @Column(name="is_active", nullable=false)
    private boolean isActive;

    // 1. Required no-argument constructor for JPA
    protected Slot() {
    }

    // 2. Constructor for creating new instances in your application
    public Slot(SystemEntity system, UUID userId, String name, boolean isCore) {
        // id is exempted from constructor because Hiberate populates it itself
        this.system = system;
        this.userId = userId;
        this.name = name;
        this.isCore = isCore;
        this.isActive = true; // slots are active on default
    }

    // 3. Getters (dont need to change name/packing_order so no Setters)
    public Long getId() { return this.id; }

    public SystemEntity getSystem() { return this.system; }
    
    public UUID getUserId() { return this.userId; }

    public String getName() { return this.name; }
    public void setName(String name) { this.name = name; }

    public boolean getIsCore() { return this.isCore; }
    public void setIsCore(boolean isCore) { this.isCore = isCore; }

    public boolean getIsActive() { return this.isActive; }
    public void setIsActive(boolean isActive) { this.isActive = isActive; }
}