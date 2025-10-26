import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../constants/app_theme.dart';
import '../../widgets/balance_display.dart';
import '../../widgets/search_bar.dart';
import '../../providers/auth_provider.dart';

class ClientWalletScreen extends StatefulWidget {
  const ClientWalletScreen({super.key});

  @override
  State<ClientWalletScreen> createState() => _ClientWalletScreenState();
}

class _ClientWalletScreenState extends State<ClientWalletScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  bool _isBalanceVisible = true;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Wallet',
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Consumer<AuthProvider>(
                    builder: (context, authProvider, child) {
                      return IconButton(
                        onPressed: () async {
                          await authProvider.refreshBalance();
                        },
                        icon: const Icon(
                          Icons.refresh,
                          color: AppTheme.primaryColor,
                        ),
                      );
                    },
                  ),
                ],
              ),
              const SizedBox(height: 24),
              
              // Balance Display
              Consumer<AuthProvider>(
                builder: (context, authProvider, child) {
                  return FutureBuilder<String>(
                    future: authProvider.getBalance(),
                    builder: (context, snapshot) {
                      final balance = snapshot.data ?? '0';
                      return BalanceDisplay(
                        balance: balance,
                        currency: 'XLM',
                        subtitle: 'Available Balance',
                        isVisible: _isBalanceVisible,
                        onVisibilityToggle: () {
                          setState(() {
                            _isBalanceVisible = !_isBalanceVisible;
                          });
                        },
                      );
                    },
                  );
                },
              ),
              const SizedBox(height: 24),
              
              // Quick Stats
              Row(
                children: [
                  Expanded(
                    child: CompactBalanceDisplay(
                      title: 'Total Spent',
                      amount: '12,450',
                      currency: 'XLM',
                      icon: Icons.trending_down,
                      iconColor: AppTheme.errorColor,
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: CompactBalanceDisplay(
                      title: 'In Escrow',
                      amount: '3,200',
                      currency: 'XLM',
                      icon: Icons.lock_outline,
                      iconColor: AppTheme.warningColor,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Search Bar
              CustomSearchBar(
                hintText: 'Search transactions...',
                controller: _searchController,
                onChanged: (value) {
                  setState(() {
                    _searchQuery = value;
                  });
                },
              ),
              const SizedBox(height: 24),
              
              // Transaction History
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Recent Transactions',
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 20,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      // TODO: Navigate to all transactions
                    },
                    child: const Text(
                      'View All',
                      style: TextStyle(
                        color: AppTheme.primaryColor,
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              
              // Transaction List
              ..._getFilteredTransactions().map((transaction) => 
                _buildTransactionItem(transaction)
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTransactionItem(Map<String, dynamic> transaction) {
    final isDebit = transaction['type'] == 'debit';
    final amount = transaction['amount'];
    final currency = transaction['currency'];
    
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.cardColor,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: AppTheme.cardSecondaryColor,
          width: 1,
        ),
      ),
      child: Row(
        children: [
          // Icon
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: (isDebit ? AppTheme.errorColor : AppTheme.successColor)
                  .withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(
              isDebit ? Icons.arrow_upward : Icons.arrow_downward,
              color: isDebit ? AppTheme.errorColor : AppTheme.successColor,
              size: 20,
            ),
          ),
          const SizedBox(width: 12),
          
          // Transaction Details
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  transaction['title'],
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  transaction['description'],
                  style: const TextStyle(
                    color: AppTheme.textSecondary,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  transaction['date'],
                  style: const TextStyle(
                    color: AppTheme.textHint,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          
          // Amount
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '${isDebit ? '-' : '+'}$amount',
                style: TextStyle(
                  color: isDebit ? AppTheme.errorColor : AppTheme.successColor,
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              Text(
                currency,
                style: const TextStyle(
                  color: AppTheme.textSecondary,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  List<Map<String, dynamic>> _getFilteredTransactions() {
    final transactions = [
      {
        'title': 'Project Payment',
        'description': 'Mobile App Development - Sarah Johnson',
        'amount': '2,500',
        'currency': 'XLM',
        'type': 'debit',
        'date': 'Dec 10, 2024',
      },
      {
        'title': 'Wallet Top-up',
        'description': 'Added funds to wallet',
        'amount': '5,000',
        'currency': 'XLM',
        'type': 'credit',
        'date': 'Dec 8, 2024',
      },
      {
        'title': 'Project Payment',
        'description': 'Website Redesign - Mike Chen',
        'amount': '1,800',
        'currency': 'XLM',
        'type': 'debit',
        'date': 'Dec 5, 2024',
      },
      {
        'title': 'Refund',
        'description': 'Cancelled project refund',
        'amount': '750',
        'currency': 'XLM',
        'type': 'credit',
        'date': 'Dec 3, 2024',
      },
      {
        'title': 'Project Payment',
        'description': 'Logo Design - Emma Wilson',
        'amount': '500',
        'currency': 'XLM',
        'type': 'debit',
        'date': 'Nov 30, 2024',
      },
    ];

    if (_searchQuery.isEmpty) return transactions;

    return transactions.where((transaction) {
      return transaction['title']?.toLowerCase().contains(_searchQuery.toLowerCase()) == true ||
          transaction['description']?.toLowerCase().contains(_searchQuery.toLowerCase()) == true;
    }).toList();
  }
}
