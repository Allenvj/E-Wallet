package com.sterling.transaction.controller;

import com.sterling.transaction.dto.TransactionResponse;
import com.sterling.transaction.dto.TransferRequest;
import com.sterling.transaction.service.TransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Phone-based transfer — looks up userId by phone number
 * then initiates a normal wallet transfer.
 */
@RestController
@RequestMapping("/api/transactions/phone")
@RequiredArgsConstructor
@Slf4j
public class PhoneTransferController {

    private final TransactionService transactionService;

    /**
     * POST /api/transactions/phone/transfer
     * Transfer money using recipient's phone number.
     */
    @PostMapping("/transfer")
    public ResponseEntity<Map<String, Object>> transferByPhone(@RequestBody Map<String, Object> req) {
        Long senderUserId    = Long.valueOf(req.get("senderUserId").toString());
        String receiverPhone = req.get("receiverPhone").toString().trim();
        BigDecimal amount    = new BigDecimal(req.get("amount").toString());
        String description   = req.getOrDefault("description", "Phone Transfer").toString();

        log.info("Phone transfer request: from userId={}, to phone={}, amount={}", senderUserId, receiverPhone, amount);

        // Lookup receiver by phone via User Service directly on port 8081
        RestTemplate restTemplate = new RestTemplate();
        Map receiverUser;
        try {
            String url = "http://localhost:8091/api/users/phone/" + receiverPhone;
            log.info("Looking up user at: {}", url);
            receiverUser = restTemplate.getForObject(url, Map.class);
        } catch (HttpClientErrorException.NotFound e) {
            log.warn("User not found for phone: {}", receiverPhone);
            return ResponseEntity.badRequest().body(
                Map.of("error", "No user found with phone number: " + receiverPhone + ". Please check the number and try again.")
            );
        } catch (Exception e) {
            log.error("Error looking up user by phone: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                Map.of("error", "Could not reach User Service. Please ensure all services are running.")
            );
        }

        if (receiverUser == null) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "No user found with phone number: " + receiverPhone)
            );
        }

        Long receiverUserId = Long.valueOf(receiverUser.get("id").toString());
        String receiverName = receiverUser.get("fullName").toString();

        if (senderUserId.equals(receiverUserId)) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "You cannot transfer money to your own account")
            );
        }

        log.info("Found receiver: {} (userId={})", receiverName, receiverUserId);

        TransferRequest transferRequest = TransferRequest.builder()
                .senderUserId(senderUserId)
                .receiverUserId(receiverUserId)
                .amount(amount)
                .description(description)
                .build();

        TransactionResponse txResponse = transactionService.transfer(transferRequest);

        if ("FAILED".equals(txResponse.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", txResponse.getFailureReason() != null ? txResponse.getFailureReason() : "Transfer failed"
            ));
        }

        return ResponseEntity.ok(Map.of(
            "transaction",   txResponse,
            "receiverName",  receiverName,
            "receiverPhone", receiverPhone,
            "message",       "₹" + amount + " sent to " + receiverName + " successfully!"
        ));
    }
}
