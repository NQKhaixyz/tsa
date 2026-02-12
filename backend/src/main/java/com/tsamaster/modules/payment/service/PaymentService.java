package com.tsamaster.modules.payment.service;

import com.tsamaster.modules.common.enums.SubscriptionType;
import com.tsamaster.modules.common.exception.ResourceNotFoundException;
import com.tsamaster.modules.payment.dto.BalanceResponse;
import com.tsamaster.modules.payment.dto.PaymentWebhookPayload;
import com.tsamaster.modules.payment.entity.Transaction;
import com.tsamaster.modules.payment.repository.TransactionRepository;
import com.tsamaster.modules.user.entity.User;
import com.tsamaster.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public void processWebhook(PaymentWebhookPayload payload) {
        if (payload.getData() == null) return;

        for (PaymentWebhookPayload.PaymentTransaction tx : payload.getData()) {
            if (transactionRepository.existsByReferenceCode(tx.getTid())) {
                log.warn("Duplicate transaction: {}", tx.getTid());
                continue;
            }

            String desc = tx.getDescription().toUpperCase().trim();
            if (!desc.startsWith("TSA ")) {
                log.warn("Unrecognized transfer: {}", desc);
                continue;
            }

            String[] parts = desc.split("\\s+");
            if (parts.length < 3) continue;

            String username = parts[1].toLowerCase();
            String action = parts[2];

            User user = userRepository.findByUsername(username).orElse(null);
            if (user == null) {
                log.warn("User not found for payment: {}", username);
                continue;
            }

            BigDecimal amount = BigDecimal.valueOf(tx.getAmount());

            if ("PREMIUM".equals(action)) {
                processPremiumSubscription(user, amount, tx.getTid());
            } else if ("NAP".equals(action)) {
                processDeposit(user, amount, tx.getTid());
            }
        }
    }

    private void processPremiumSubscription(User user, BigDecimal amount, String refCode) {
        user.setSubscriptionType(SubscriptionType.PREMIUM);
        userRepository.save(user);

        Transaction transaction = Transaction.builder()
            .user(user)
            .amount(amount)
            .type("SUBSCRIPTION")
            .status("COMPLETED")
            .referenceCode(refCode)
            .paymentMethod("BANK_TRANSFER")
            .description("Premium subscription")
            .build();
        transactionRepository.save(transaction);
        log.info("User {} upgraded to PREMIUM", user.getUsername());
    }

    private void processDeposit(User user, BigDecimal amount, String refCode) {
        user.setBalance(user.getBalance().add(amount));
        userRepository.save(user);

        Transaction transaction = Transaction.builder()
            .user(user)
            .amount(amount)
            .type("DEPOSIT")
            .status("COMPLETED")
            .referenceCode(refCode)
            .paymentMethod("BANK_TRANSFER")
            .description("Xu deposit: " + amount)
            .build();
        transactionRepository.save(transaction);
        log.info("User {} deposited {} Xu", user.getUsername(), amount);
    }

    @Transactional(readOnly = true)
    public BalanceResponse getBalance(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<BalanceResponse.TransactionDto> transactions = transactionRepository
            .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 20))
            .getContent().stream()
            .map(t -> BalanceResponse.TransactionDto.builder()
                .id(t.getId())
                .amount(t.getAmount())
                .type(t.getType())
                .status(t.getStatus())
                .description(t.getDescription())
                .createdAt(t.getCreatedAt())
                .build())
            .toList();

        return BalanceResponse.builder()
            .balance(user.getBalance())
            .transactions(transactions)
            .build();
    }
}
