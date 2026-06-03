package com.sterling.payment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String paymentId;          // e.g. PAY_ABC123

    @Column(nullable = false)
    private String orderId;            // e.g. ORD_XYZ456

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private String currency;           // INR

    @Enumerated(EnumType.STRING)
    private PaymentStatus status;

    private String method;             // UPI | CARD | NETBANKING | WALLET

    private String description;

    private String failureReason;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime completedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (currency == null) currency = "INR";
        if (status == null) status = PaymentStatus.CREATED;
    }
}
