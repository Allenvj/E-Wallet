package com.sterling.payment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// ── Create Order ─────────────────────────────────────
@Data @Builder @NoArgsConstructor @AllArgsConstructor
class CreateOrderRequest {
    @NotNull private Long userId;
    @NotNull @DecimalMin("1.00") private BigDecimal amount;
    private String description;
}

// ── Process Payment ──────────────────────────────────
@Data @Builder @NoArgsConstructor @AllArgsConstructor
class ProcessPaymentRequest {
    @NotBlank private String orderId;
    @NotBlank private String method;   // UPI | CARD | NETBANKING | WALLET
    private String upiId;             // if method=UPI
    private String cardLast4;         // if method=CARD
}

// ── Refund ───────────────────────────────────────────
@Data @Builder @NoArgsConstructor @AllArgsConstructor
class RefundRequest {
    @NotBlank private String paymentId;
    private String reason;
}
