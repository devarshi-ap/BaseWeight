package io.github.devarshi_ap.baseweight_api.user;

import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.http.HttpStatus;

@ResponseStatus(HttpStatus.UNAUTHORIZED)
public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String googleSub) {
        super("User not found with googleSub: " + googleSub);
    }
}
