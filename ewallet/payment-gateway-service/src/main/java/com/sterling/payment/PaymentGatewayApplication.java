package com.sterling.payment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Mock Payment Gateway Service — simulates Razorpay.
 * Runs on port 8084, registers with Eureka.
 */
@SpringBootApplication
@EnableDiscoveryClient
public class PaymentGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(PaymentGatewayApplication.class, args);
    }
}
