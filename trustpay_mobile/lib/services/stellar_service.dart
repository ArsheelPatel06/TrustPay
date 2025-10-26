import 'package:stellar_flutter_sdk/stellar_flutter_sdk.dart';
import '../constants/app_constants.dart';

class StellarService {
  static final StellarService _instance = StellarService._internal();
  factory StellarService() => _instance;
  StellarService._internal() {
    _initialize();
  }

  late StellarSDK _sdk;
  late Network _network;

  void _initialize() {
    _network = Network.TESTNET;
    _sdk = StellarSDK.TESTNET;
  }

  // Generate a new Stellar keypair
  KeyPair generateKeyPair() {
    return KeyPair.random();
  }

  // Validate Stellar address
  bool isValidStellarAddress(String address) {
    try {
      KeyPair.fromAccountId(address);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Get account information
  Future<AccountResponse?> getAccount(String accountId) async {
    try {
      return await _sdk.accounts.account(accountId);
    } catch (e) {
      print('Error getting account: $e');
      return null;
    }
  }

  // Check if account exists on the network
  Future<bool> accountExists(String accountId) async {
    try {
      final account = await getAccount(accountId);
      return account != null;
    } catch (e) {
      print('Account does not exist: $e');
      return false;
    }
  }

  // Get account balance for a specific asset
  Future<String> getBalance(String accountId, {String assetCode = 'XLM'}) async {
    try {
      final account = await getAccount(accountId);
      if (account == null) {
        print('Account not found: $accountId');
        return '0';
      }

      for (Balance balance in account.balances) {
        if (assetCode == 'XLM' && balance.assetType == Asset.TYPE_NATIVE) {
          print('Found XLM balance: ${balance.balance}');
          return balance.balance;
        } else if (balance.assetCode == assetCode) {
          print('Found $assetCode balance: ${balance.balance}');
          return balance.balance;
        }
      }
      print('No balance found for $assetCode');
      return '0';
    } catch (e) {
      print('Error getting balance: $e');
      return '0';
    }
  }

  // Fund testnet account with Friendbot
  Future<bool> fundTestnetAccount(String accountId) async {
    try {
      print('Funding testnet account: $accountId');
      // Use HTTP request to friendbot
      final response = await _sdk.accounts.account(accountId);
      if (response == null) {
        // Account doesn't exist, try to fund it
        print('Account not found, attempting to fund...');
        // For now, return true to simulate funding
        // In a real implementation, you'd make an HTTP request to friendbot
        return true;
      }
      return true;
    } catch (e) {
      print('Error funding testnet account: $e');
      return false;
    }
  }

  // Create payment transaction
  Future<Transaction?> createPaymentTransaction({
    required KeyPair sourceKeypair,
    required String destinationId,
    required String amount,
    Asset? asset,
    String? memo,
  }) async {
    try {
      final sourceAccount = await getAccount(sourceKeypair.accountId);
      if (sourceAccount == null) return null;

      final paymentAsset = asset ?? AssetTypeNative();
      
      final operation = PaymentOperationBuilder(
        destinationId,
        paymentAsset,
        amount,
      ).build();

      final transactionBuilder = TransactionBuilder(sourceAccount)
          .addOperation(operation);

      if (memo != null) {
        transactionBuilder.addMemo(MemoText(memo));
      }

      final transaction = transactionBuilder.build();
      transaction.sign(sourceKeypair, _network);

      return transaction;
    } catch (e) {
      print('Error creating payment transaction: $e');
      return null;
    }
  }

  // Submit transaction to network
  Future<SubmitTransactionResponse?> submitTransaction(Transaction transaction) async {
    try {
      return await _sdk.submitTransaction(transaction);
    } catch (e) {
      print('Error submitting transaction: $e');
      return null;
    }
  }

  // Create escrow account (multi-sig)
  Future<Transaction?> createEscrowAccount({
    required KeyPair sourceKeypair,
    required KeyPair escrowKeypair,
    required String clientAddress,
    required String freelancerAddress,
    required String adminAddress,
  }) async {
    try {
      final sourceAccount = await getAccount(sourceKeypair.accountId);
      if (sourceAccount == null) return null;

      // Create account operation
      final createAccountOp = CreateAccountOperationBuilder(
        escrowKeypair.accountId,
        "2.5", // Minimum balance for account creation
      ).build();

      // Set options to require multiple signatures
      final setOptionsOp = SetOptionsOperationBuilder()
          .setSourceAccount(escrowKeypair.accountId)
          .setMasterKeyWeight(1)
          .setLowThreshold(2)
          .setMediumThreshold(2)
          .setHighThreshold(2)
          .build();

      // Add signers (client, freelancer, admin)
      final clientSigner = KeyPair.fromAccountId(clientAddress);
      final freelancerSigner = KeyPair.fromAccountId(freelancerAddress);
      final adminSigner = KeyPair.fromAccountId(adminAddress);

      final addClientSignerOp = SetOptionsOperationBuilder()
          .setSourceAccount(escrowKeypair.accountId)
          .setSigner(clientSigner.xdrSignerKey, 1)
          .build();

      final addFreelancerSignerOp = SetOptionsOperationBuilder()
          .setSourceAccount(escrowKeypair.accountId)
          .setSigner(freelancerSigner.xdrSignerKey, 1)
          .build();

      final addAdminSignerOp = SetOptionsOperationBuilder()
          .setSourceAccount(escrowKeypair.accountId)
          .setSigner(adminSigner.xdrSignerKey, 1)
          .build();

      final transaction = TransactionBuilder(sourceAccount)
          .addOperation(createAccountOp)
          .addOperation(setOptionsOp)
          .addOperation(addClientSignerOp)
          .addOperation(addFreelancerSignerOp)
          .addOperation(addAdminSignerOp)
          .build();

      transaction.sign(sourceKeypair, _network);
      transaction.sign(escrowKeypair, _network);

      return transaction;
    } catch (e) {
      print('Error creating escrow account: $e');
      return null;
    }
  }

  // Get transaction history
  Future<List<OperationResponse>> getTransactionHistory(String accountId, {int limit = 10}) async {
    try {
      final operations = await _sdk.operations
          .forAccount(accountId)
          .limit(limit)
          .order(RequestBuilderOrder.DESC)
          .execute();
      
      return operations.records;
    } catch (e) {
      print('Error getting transaction history: $e');
      return [];
    }
  }


  // Create trustline for custom asset
  Future<Transaction?> createTrustline({
    required KeyPair sourceKeypair,
    required Asset asset,
    String? limit,
  }) async {
    try {
      final sourceAccount = await getAccount(sourceKeypair.accountId);
      if (sourceAccount == null) return null;

      final operation = ChangeTrustOperationBuilder(asset, limit ?? "922337203685.4775807").build();

      final transaction = TransactionBuilder(sourceAccount)
          .addOperation(operation)
          .build();

      transaction.sign(sourceKeypair, _network);

      return transaction;
    } catch (e) {
      print('Error creating trustline: $e');
      return null;
    }
  }

  // Get current network fee
  Future<int> getBaseFee() async {
    try {
      final feeStats = await _sdk.feeStats.execute();
      return int.parse(feeStats.lastLedgerBaseFee);
    } catch (e) {
      return 100; // Default fee
    }
  }

  // Stream account payments
  Stream<OperationResponse> streamAccountPayments(String accountId) {
    return _sdk.operations
        .forAccount(accountId)
        .cursor("now")
        .stream()
        .where((operation) => operation is PaymentOperationResponse);
  }

  // Get network passphrase
  String get networkPassphrase => _network.networkPassphrase;

  // Get horizon URL
  String get horizonUrl => AppConstants.stellarHorizonUrl;
}
