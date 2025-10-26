import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:stellar_flutter_sdk/stellar_flutter_sdk.dart';
import '../../providers/auth_provider.dart';
import '../../constants/app_theme.dart';
import '../../constants/app_constants.dart';
import '../../widgets/custom_button.dart';
import '../../widgets/custom_text_field.dart';
import '../../widgets/loading_overlay.dart';
import '../../widgets/gradient_card.dart';
import '../../widgets/balance_display.dart';

class WalletFunctionalityScreen extends StatefulWidget {
  const WalletFunctionalityScreen({Key? key}) : super(key: key);

  @override
  State<WalletFunctionalityScreen> createState() => _WalletFunctionalityScreenState();
}

class _WalletFunctionalityScreenState extends State<WalletFunctionalityScreen> {
  final _recipientController = TextEditingController();
  final _amountController = TextEditingController();
  final _memoController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  
  String _balance = '0';
  bool _isLoadingBalance = false;
  List<OperationResponse> _transactions = [];
  bool _isLoadingTransactions = false;

  @override
  void initState() {
    super.initState();
    _loadWalletData();
  }

  @override
  void dispose() {
    _recipientController.dispose();
    _amountController.dispose();
    _memoController.dispose();
    super.dispose();
  }

  Future<void> _loadWalletData() async {
    await _loadBalance();
    await _loadTransactions();
  }

  Future<void> _loadBalance() async {
    setState(() => _isLoadingBalance = true);
    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);
      final balance = await authProvider.getBalance();
      setState(() => _balance = balance);
    } catch (e) {
      _showErrorSnackBar('Failed to load balance: $e');
    } finally {
      setState(() => _isLoadingBalance = false);
    }
  }

  Future<void> _loadTransactions() async {
    setState(() => _isLoadingTransactions = true);
    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);
      if (authProvider.stellarAddress != null) {
        // TODO: Implement transaction history loading
        setState(() => _transactions = []);
      }
    } catch (e) {
      _showErrorSnackBar('Failed to load transactions: $e');
    } finally {
      setState(() => _isLoadingTransactions = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Stellar Wallet'),
        backgroundColor: AppTheme.backgroundColor,
        foregroundColor: AppTheme.textPrimary,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadWalletData,
          ),
        ],
      ),
      body: LoadingOverlay(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(AppConstants.defaultPadding),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _buildWalletInfo(),
              const SizedBox(height: 24),
              _buildBalanceCard(),
              const SizedBox(height: 24),
              _buildSendPaymentSection(),
              const SizedBox(height: 24),
              _buildTransactionHistory(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWalletInfo() {
    return Consumer<AuthProvider>(
      builder: (context, authProvider, child) {
        return GradientCard(
          gradientColors: AppTheme.cyanGradient,
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(24),
                      ),
                      child: const Icon(
                        Icons.account_balance_wallet,
                        color: Colors.white,
                        size: 24,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Stellar Wallet',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Testnet Account',
                            style: TextStyle(
                              color: Colors.white.withValues(alpha: 0.8),
                              fontSize: 14,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Wallet Address:',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      const SizedBox(height: 4),
                      SelectableText(
                        authProvider.stellarAddress ?? 'Not connected',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontFamily: 'monospace',
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildBalanceCard() {
    return GradientCard(
      gradientColors: AppTheme.purpleGradient,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'XLM Balance',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                if (_isLoadingBalance)
                  const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                    ),
                  )
                else
                  IconButton(
                    icon: const Icon(Icons.refresh, color: Colors.white),
                    onPressed: _loadBalance,
                  ),
              ],
            ),
            const SizedBox(height: 12),
            BalanceDisplay(
              balance: _balance,
              currency: 'XLM',
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: CustomButton(
                    text: 'Fund Account',
                    onPressed: _fundAccount,
                    type: ButtonType.outlined,
                    textColor: Colors.white,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: CustomButton(
                    text: 'View on Explorer',
                    onPressed: _viewOnExplorer,
                    type: ButtonType.outlined,
                    textColor: Colors.white,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSendPaymentSection() {
    return Card(
      color: AppTheme.surfaceColor,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Send Payment',
                style: TextStyle(
                  color: AppTheme.textPrimary,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _recipientController,
                label: 'Recipient Address',
                hintText: 'Enter Stellar address (G...)',
                validator: _validateStellarAddress,
                prefixIcon: const Icon(Icons.person),
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _amountController,
                label: 'Amount (XLM)',
                hintText: 'Enter amount to send',
                keyboardType: TextInputType.number,
                validator: _validateAmount,
                prefixIcon: const Icon(Icons.attach_money),
              ),
              const SizedBox(height: 16),
              CustomTextField(
                controller: _memoController,
                label: 'Memo (Optional)',
                hintText: 'Add a memo to the transaction',
                prefixIcon: const Icon(Icons.note),
              ),
              const SizedBox(height: 20),
              Consumer<AuthProvider>(
                builder: (context, authProvider, child) {
                  return CustomButton(
                    text: 'Send Payment',
                    onPressed: _sendPayment,
                    isLoading: authProvider.isLoading,
                    enabled: _formKey.currentState?.validate() ?? false,
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTransactionHistory() {
    return Card(
      color: AppTheme.surfaceColor,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Transaction History',
                  style: TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                if (_isLoadingTransactions)
                  const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                else
                  IconButton(
                    icon: const Icon(Icons.refresh),
                    onPressed: _loadTransactions,
                  ),
              ],
            ),
            const SizedBox(height: 16),
            if (_transactions.isEmpty)
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppTheme.backgroundColor,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Center(
                  child: Text(
                    'No transactions yet',
                    style: TextStyle(
                      color: AppTheme.textSecondary,
                      fontSize: 14,
                    ),
                  ),
                ),
              )
            else
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _transactions.length,
                itemBuilder: (context, index) {
                  final transaction = _transactions[index];
                  return _buildTransactionItem(transaction);
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildTransactionItem(OperationResponse transaction) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppTheme.backgroundColor,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: AppTheme.primaryColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: const Icon(
              Icons.swap_horiz,
              color: AppTheme.primaryColor,
              size: 20,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Payment',
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  'Transaction ID: ${transaction.id}',
                  style: const TextStyle(
                    color: AppTheme.textSecondary,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  String? _validateStellarAddress(String? value) {
    if (value == null || value.isEmpty) {
      return 'Recipient address is required';
    }
    if (!value.startsWith('G') || value.length != 56) {
      return 'Invalid Stellar address format';
    }
    return null;
  }

  String? _validateAmount(String? value) {
    if (value == null || value.isEmpty) {
      return 'Amount is required';
    }
    final amount = double.tryParse(value);
    if (amount == null || amount <= 0) {
      return 'Enter a valid amount';
    }
    if (amount > double.parse(_balance)) {
      return 'Insufficient balance';
    }
    return null;
  }

  Future<void> _fundAccount() async {
    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);
      final success = await authProvider.fundTestnetAccount();
      if (success) {
        _showSuccessSnackBar('Account funded successfully!');
        await _loadBalance();
      } else {
        _showErrorSnackBar('Failed to fund account');
      }
    } catch (e) {
      _showErrorSnackBar('Error funding account: $e');
    }
  }

  Future<void> _viewOnExplorer() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    if (authProvider.stellarAddress != null) {
      final url = 'https://testnet.stellarchain.io/account/${authProvider.stellarAddress}';
      // TODO: Implement URL launcher
      _showInfoSnackBar('Explorer URL: $url');
    }
  }

  Future<void> _sendPayment() async {
    if (!_formKey.currentState!.validate()) return;

    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);
      
      // Create payment transaction
      final transactionXdr = await authProvider.createPaymentTransaction(
        destinationId: _recipientController.text,
        amount: _amountController.text,
        memo: _memoController.text.isNotEmpty ? _memoController.text : null,
      );

      if (transactionXdr == null) {
        _showErrorSnackBar('Failed to create transaction');
        return;
      }

      // Submit transaction
      final success = await authProvider.submitTransaction(transactionXdr);
      if (success) {
        _showSuccessSnackBar('Payment sent successfully!');
        _clearForm();
        // Refresh balance after successful transaction
        await authProvider.refreshBalance();
        await _loadWalletData();
      } else {
        _showErrorSnackBar('Failed to send payment');
      }
    } catch (e) {
      _showErrorSnackBar('Error sending payment: $e');
    }
  }

  void _clearForm() {
    _recipientController.clear();
    _amountController.clear();
    _memoController.clear();
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: AppTheme.errorColor,
      ),
    );
  }

  void _showSuccessSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: AppTheme.successColor,
      ),
    );
  }

  void _showInfoSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: AppTheme.primaryColor,
      ),
    );
  }
}
