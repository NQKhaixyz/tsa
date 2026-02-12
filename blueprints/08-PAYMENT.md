# 08 - PAYMENT INTEGRATION

> **Ref**: IDEA.MD Section 4C
> **MVP Strategy**: Bank transfer with automated verification (Casso/SePay)
> **Future**: Momo, VNPAY QR integration
> **Models**: Premium subscription + per-exam purchase + coin balance

---

## Section 1: Payment Models

### 1.1 Business Model Overview

```
┌──────────────────────────────────────────────────┐
│                 Payment Flows                     │
├──────────────────────────────────────────────────┤
│                                                   │
│  1. PREMIUM Subscription                          │
│     User pays monthly/yearly                      │
│     -> Unlock ALL premium exams                   │
│     -> Prices: 49k/month, 199k/6months, 349k/yr │
│                                                   │
│  2. Per-Exam Purchase (Xu/Coins)                  │
│     User buys Xu (coins)                          │
│     -> Spend Xu to unlock individual exams        │
│     -> 1 Xu = 1 VND                               │
│                                                   │
│  3. Free Tier                                     │
│     Access to free exams only                     │
│     Limited analytics (last 3 exams)              │
│                                                   │
└──────────────────────────────────────────────────┘
```

### 1.2 Transaction Types

| Type | Description | Example |
|------|-------------|---------|
| `DEPOSIT` | User adds money/Xu to balance | +50,000 Xu |
| `SUBSCRIPTION` | User buys premium subscription | -199,000 |
| `EXAM_PURCHASE` | User buys single exam with Xu | -10,000 Xu |
| `REFUND` | Admin refunds a transaction | +10,000 Xu |

---

## Section 2: Webhook Handler (Casso/SePay)

### Flow:
```
User transfers money -> Bank -> Casso/SePay detects -> Webhook POST -> Our server
```

### 2.1 Webhook Endpoint

**API**: `POST /api/v1/webhooks/payment`
**Access**: Public (but verified by secret key)

**Casso Webhook Payload** (example):
```json
{
  "error": 0,
  "data": [
    {
      "id": 123456,
      "tid": "FT26010123456",
      "description": "TSA KHAI123 PREMIUM",
      "amount": 199000,
      "cusum_balance": 5000000,
      "when": "2026-01-15 10:30:00",
      "bank_sub_acc_id": "1234567890"
    }
  ]
}
```

### 2.2 Payment Processing Logic

**File**: `src/main/java/com/tsamaster/modules/payment/service/PaymentService.java`

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    @Value("${app.payment.webhook-secret}")
    private String webhookSecret;

    /**
     * Parse transfer description to identify user and payment type.
     * Expected format: "TSA {USERNAME} {TYPE}"
     * Examples:
     *   "TSA KHAI123 PREMIUM"     -> Premium subscription
     *   "TSA KHAI123 NAP 50000"   -> Deposit 50,000 Xu
     */
    @Transactional
    public void processWebhook(PaymentWebhookPayload payload) {
        for (PaymentTransaction tx : payload.getData()) {
            // 1. Check for duplicate (idempotency)
            if (transactionRepository.existsByReferenceCode(tx.getTid())) {
                log.warn("Duplicate transaction: {}", tx.getTid());
                continue;
            }

            // 2. Parse description
            String desc = tx.getDescription().toUpperCase().trim();
            if (!desc.startsWith("TSA ")) {
                log.warn("Unrecognized transfer: {}", desc);
                continue;
            }

            String[] parts = desc.split("\\s+");
            if (parts.length < 3) continue;

            String username = parts[1];
            String action = parts[2];

            // 3. Find user
            User user = userRepository.findByUsername(username.toLowerCase())
                .orElse(null);
            if (user == null) {
                log.warn("User not found for payment: {}", username);
                continue;
            }

            // 4. Process based on action
            BigDecimal amount = BigDecimal.valueOf(tx.getAmount());

            if ("PREMIUM".equals(action)) {
                processPremiumSubscription(user, amount, tx.getTid());
            } else if ("NAP".equals(action)) {
                processDeposit(user, amount, tx.getTid());
            }
        }
    }

    private void processPremiumSubscription(User user, BigDecimal amount, String refCode) {
        // Validate amount matches a subscription plan
        // 49k = 1 month, 199k = 6 months, 349k = 1 year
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
}
```

### 2.3 Webhook Controller

**File**: `src/main/java/com/tsamaster/modules/payment/controller/PaymentWebhookController.java`

```java
@RestController
@RequestMapping("/api/v1/webhooks")
@RequiredArgsConstructor
public class PaymentWebhookController {

    private final PaymentService paymentService;

    @Value("${app.payment.webhook-secret}")
    private String webhookSecret;

    @PostMapping("/payment")
    public ResponseEntity<String> handlePaymentWebhook(
            @RequestHeader(value = "Secure-Token", required = false) String token,
            @RequestBody PaymentWebhookPayload payload) {

        // Verify webhook authenticity
        if (!webhookSecret.equals(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token");
        }

        paymentService.processWebhook(payload);
        return ResponseEntity.ok("OK");
    }
}
```

**Important**: Add this endpoint to `SecurityConfig` as `permitAll()`:
```java
.requestMatchers("/api/v1/webhooks/**").permitAll()
```

---

## Section 3: Premium Access Control

### 3.1 Exam Access Check

This is integrated into the exam start flow (see `05-EXAM-ENGINE.md`):

```java
// In TestSessionService.startExam():
if (exam.getPrice().compareTo(BigDecimal.ZERO) > 0) {
    // Premium exam - check access
    if (user.getSubscriptionType() == SubscriptionType.PREMIUM) {
        // Premium user - allow access to all exams
    } else if (user.getBalance().compareTo(exam.getPrice()) >= 0) {
        // User has enough Xu - deduct and allow
        user.setBalance(user.getBalance().subtract(exam.getPrice()));
        userRepository.save(user);

        Transaction tx = Transaction.builder()
            .user(user)
            .amount(exam.getPrice().negate())
            .type("EXAM_PURCHASE")
            .status("COMPLETED")
            .description("Purchased exam: " + exam.getTitle())
            .build();
        transactionRepository.save(tx);
    } else {
        throw new BusinessException(
            "Insufficient balance. Required: " + exam.getPrice() + " Xu");
    }
}
```

### 3.2 Analytics Access Control

For FREE users, limit analytics to last 3 completed exams:

```java
// In AnalyticsService:
if (user.getSubscriptionType() == SubscriptionType.FREE) {
    sessions = sessions.stream()
        .sorted(Comparator.comparing(TestSession::getCreatedAt).reversed())
        .limit(3)
        .toList();
}
```

---

## Section 4: Coin/Xu Balance System

### 4.1 Balance APIs

**GET `/api/v1/user/balance`**:
```json
{
  "success": true,
  "data": {
    "balance": 50000.00,
    "transactions": [
      {
        "id": 1,
        "amount": 100000.00,
        "type": "DEPOSIT",
        "status": "COMPLETED",
        "description": "Xu deposit",
        "createdAt": "2026-01-10T10:00:00"
      },
      {
        "id": 2,
        "amount": -50000.00,
        "type": "EXAM_PURCHASE",
        "status": "COMPLETED",
        "description": "Purchased exam: TSA Mock 3",
        "createdAt": "2026-01-12T14:00:00"
      }
    ]
  }
}
```

**GET `/api/v1/user/transactions?page=0&size=20`**: Paginated transaction history.

---

## Section 5: Frontend Payment UI

### 5.1 Payment Page

**File**: `src/app/(main)/payment/page.tsx`

**Layout**:
```
┌──────────────────────────────────────────────┐
│ Nap Xu / Mua Premium                          │
├──────────────────────────────────────────────┤
│                                               │
│  Current Balance: 50,000 Xu                   │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │ Premium Plans                            │ │
│  │                                          │ │
│  │  ○ 1 thang  - 49,000d                   │ │
│  │  ● 6 thang  - 199,000d  (Tiet kiem 40%) │ │
│  │  ○ 12 thang - 349,000d  (Tiet kiem 50%) │ │
│  └─────────────────────────────────────────┘ │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │ Nap Xu (Coins)                           │ │
│  │  Quick amounts: [50k] [100k] [200k]     │ │
│  │  Custom: [________] VND                   │ │
│  └─────────────────────────────────────────┘ │
│                                               │
│  Payment Instructions:                        │
│  Bank: Vietcombank                            │
│  Account: 1234567890                          │
│  Content: TSA {username} PREMIUM              │
│           or TSA {username} NAP {amount}      │
│                                               │
│  [QR Code]                                    │
│                                               │
└──────────────────────────────────────────────┘
```

---

## Section 6: Configuration

**application.yml additions**:
```yaml
app:
  payment:
    webhook-secret: ${PAYMENT_WEBHOOK_SECRET:your-webhook-secret}
    bank-account: "1234567890"
    bank-name: "Vietcombank"
    account-holder: "NGUYEN ANH KHAI"
```

---

## Section 7: Agent Implementation Steps

1. Create `PaymentWebhookPayload` DTO matching Casso/SePay format.
2. Create `PaymentService.java` with webhook processing logic.
3. Create `PaymentWebhookController.java`.
4. Add webhook endpoint to `SecurityConfig` (permitAll).
5. Create balance and transaction query APIs in `UserController`.
6. Add premium access check to `TestSessionService.startExam()`.
7. Add analytics limit for FREE users in `AnalyticsService`.
8. Create frontend payment page with bank transfer instructions.
9. **Test webhook**:
   a. Use curl to POST a mock Casso webhook payload.
   b. Verify user subscription is updated.
   c. Verify transaction is created.
   d. Verify duplicate transactions are rejected (idempotency).
10. Test premium exam access flow end-to-end.
