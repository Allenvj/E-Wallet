package com.sterling.payment.entity;

public enum PaymentStatus {
    CREATED,      // Order created, payment not yet initiated
    PROCESSING,   // Payment being processed
    SUCCESS,      // Payment successful
    FAILED,       // Payment failed
    REFUNDED      // Payment refunded
}
