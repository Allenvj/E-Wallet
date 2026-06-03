package com.sterling.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Sterling E-Wallet API Gateway
 *
 * Single entry point for ALL microservices.
 * Runs on port 8080 — frontend only needs this one URL.
 *
 * Routes:
 *   /api/auth/**          → user-service      :8081
 *   /api/users/**         → user-service      :8081
 *   /api/admin/users/**   → user-service      :8081
 *   /api/wallets/**       → wallet-service    :8082
 *   /api/razorpay/**      → wallet-service    :8082
 *   /api/admin/wallets/** → wallet-service    :8082
 *   /api/transactions/**  → transaction-service :8083
 *   /api/admin/transactions/** → transaction-service :8083
 *   /api/payments/**      → payment-gateway-service :8084
 */
@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
