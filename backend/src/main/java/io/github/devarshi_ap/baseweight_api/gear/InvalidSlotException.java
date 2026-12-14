package io.github.devarshi_ap.baseweight_api.gear;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InvalidSlotException extends RuntimeException {
    public InvalidSlotException(Long slotId) {
        super("Slot " + slotId + " does not exist or isn't available to this user");
    }
}
