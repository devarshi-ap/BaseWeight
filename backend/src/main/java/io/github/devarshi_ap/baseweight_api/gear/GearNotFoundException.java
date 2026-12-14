package io.github.devarshi_ap.baseweight_api.gear;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class GearNotFoundException extends RuntimeException {
    public GearNotFoundException(UUID id) {
        super("Gear not found with ID: " + id);
    }
}
