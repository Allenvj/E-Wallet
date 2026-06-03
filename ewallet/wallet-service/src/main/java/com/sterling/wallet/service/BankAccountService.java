package com.sterling.wallet.service;

import com.sterling.wallet.entity.BankAccount;
import com.sterling.wallet.repository.BankAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class BankAccountService {

    private final BankAccountRepository bankAccountRepository;

    /**
     * Link a new bank account to a user.
     */
    @Transactional
    public BankAccount linkBankAccount(Long userId, Map<String, String> req) {
        String accountNumber = req.get("accountNumber");

        if (bankAccountRepository.existsByUserIdAndAccountNumber(userId, accountNumber)) {
            throw new IllegalArgumentException("This bank account is already linked");
        }

        // If this is the first account, make it primary
        boolean isPrimary = bankAccountRepository.findByUserId(userId).isEmpty();

        BankAccount account = BankAccount.builder()
                .userId(userId)
                .bankName(req.get("bankName"))
                .accountHolderName(req.get("accountHolderName"))
                .accountNumber(accountNumber)
                .ifscCode(req.get("ifscCode").toUpperCase())
                .accountType(req.getOrDefault("accountType", "SAVINGS"))
                .primary(isPrimary)
                .verified(true)
                .build();

        BankAccount saved = bankAccountRepository.save(account);
        log.info("Bank account linked for userId: {}, bank: {}", userId, req.get("bankName"));
        return saved;
    }

    /**
     * Get all linked bank accounts for a user.
     */
    public List<BankAccount> getBankAccounts(Long userId) {
        return bankAccountRepository.findByUserId(userId);
    }

    /**
     * Set a bank account as primary.
     */
    @Transactional
    public BankAccount setPrimary(Long userId, Long accountId) {
        // Remove primary from all accounts
        bankAccountRepository.findByUserId(userId).forEach(acc -> {
            acc.setPrimary(false);
            bankAccountRepository.save(acc);
        });

        // Set new primary
        BankAccount account = bankAccountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Bank account not found"));
        account.setPrimary(true);
        return bankAccountRepository.save(account);
    }

    /**
     * Remove a linked bank account.
     */
    @Transactional
    public void removeBankAccount(Long userId, Long accountId) {
        BankAccount account = bankAccountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Bank account not found"));
        if (!account.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized");
        }
        bankAccountRepository.delete(account);
        log.info("Bank account removed for userId: {}", userId);
    }
}
