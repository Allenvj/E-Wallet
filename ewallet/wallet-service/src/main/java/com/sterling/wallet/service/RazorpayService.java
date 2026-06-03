package com.sterling.wallet.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.sterling.wallet.entity.Wallet;
import com.sterling.wallet.entity.WalletStatus;
import com.sterling.wallet.repository.WalletRepository;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;

/**
 * Integrates with real Razorpay API.
 * Flow:
 * 1. createOrder()   → calls Razorpay API → returns orderId
 * 2. Frontend opens  → Razorpay checkout popup (user pays via UPI/Card/NetBanking)
 * 3. verifyAndCredit() → verifies Razorpay signature → credits wallet
 */
@Service
@Slf4j
public class RazorpayService {

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    private final WalletRepository walletRepository;

    public RazorpayService(WalletRepository walletRepository) {
        this.walletRepository = walletRepository;
    }

    /**
     * Step 1: Create a Razorpay order.
     * Amount in paise (1 INR = 100 paise).
     */
    public Map<String, Object> createOrder(Long userId, BigDecimal amount) {
        try {
            RazorpayClient client = new RazorpayClient(keyId, keySecret);

            JSONObject options = new JSONObject();
            options.put("amount", amount.multiply(new BigDecimal("100")).intValue()); // paise
            options.put("currency", "INR");
            options.put("receipt", "WALLET_" + userId + "_" + System.currentTimeMillis());
            options.put("notes", new JSONObject().put("userId", userId).put("purpose", "wallet_topup"));

            Order order = client.orders.create(options);

            log.info("Razorpay order created: {} for userId: {} amount: ₹{}", order.get("id"), userId, amount);

            return Map.of(
                "orderId",   order.get("id").toString(),
                "amount",    amount,
                "currency",  "INR",
                "keyId",     keyId
            );
        } catch (Exception e) {
            log.error("Failed to create Razorpay order: {}", e.getMessage());
            throw new RuntimeException("Failed to create payment order: " + e.getMessage());
        }
    }

    /**
     * Step 2: Verify Razorpay payment signature and credit wallet.
     * Called after user completes payment on Razorpay checkout.
     */
    @Transactional
    public Map<String, Object> verifyAndCredit(
            Long userId,
            BigDecimal amount,
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature) {

        // Verify signature — prevents fraud
        if (!verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
            throw new SecurityException("Payment verification failed — invalid signature");
        }

        // Credit wallet
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found for userId: " + userId));

        if (wallet.getStatus() != WalletStatus.ACTIVE) {
            throw new IllegalStateException("Wallet is not active");
        }

        BigDecimal oldBalance = wallet.getBalance();
        wallet.setBalance(wallet.getBalance().add(amount));
        walletRepository.save(wallet);

        log.info("Wallet credited via Razorpay: userId={}, amount=₹{}, paymentId={}, newBalance=₹{}",
                userId, amount, razorpayPaymentId, wallet.getBalance());

        return Map.of(
            "success",      true,
            "paymentId",    razorpayPaymentId,
            "orderId",      razorpayOrderId,
            "amount",       amount,
            "oldBalance",   oldBalance,
            "newBalance",   wallet.getBalance(),
            "message",      "₹" + amount + " added to your wallet successfully!"
        );
    }

    /**
     * Verify HMAC-SHA256 signature from Razorpay.
     * Ensures the payment callback is genuinely from Razorpay.
     */
    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String generated = HexFormat.of().formatHex(hash);
            boolean valid = generated.equals(signature);
            if (!valid) log.warn("Signature mismatch! orderId={}, paymentId={}", orderId, paymentId);
            return valid;
        } catch (Exception e) {
            log.error("Signature verification error: {}", e.getMessage());
            return false;
        }
    }
}
