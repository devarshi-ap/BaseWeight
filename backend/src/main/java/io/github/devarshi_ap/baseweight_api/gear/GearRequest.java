// immutable DTO for shaping the exact data sent to Server for Gear (API contract in direction of Client->Server)

package io.github.devarshi_ap.baseweight_api.gear;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GearRequest (
    // [slotId], name, unitWeightG, quantity
    @NotNull
    Long slotId,

    @NotBlank
    @Size(max= 50)
    String name,
    
    @Min(value= 1, message = "Weight must be at least 1g")
    @Max(value= 99_999, message = "Weight cannot exceed 99,999g")
    @NotNull
    Integer unitWeightG,
    
    @Min(value= 1, message = "Quantity must be at least 1")
    @Max(value= 99, message = "Quantity cannot exceed 99")
    @NotNull
    Integer quantity
) {}
