import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../constants/app_theme.dart';
import '../../widgets/balance_display.dart';
import '../../widgets/search_bar.dart';
import '../../providers/auth_provider.dart';

class FreelancerWalletScreen extends StatefulWidget {
  const FreelancerWalletScreen({super.key});

  @override
  State<FreelancerWalletScreen> createState() => _FreelancerWalletScreenState();
}

class _FreelancerWalletScreenState extends State<FreelancerWalletScreen> {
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
                        subtitle: 'Total Earnings',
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
                      title: 'This Month',
                      amount: '2,450',
                      currency: 'XLM',
                      icon: Icons.trending_up,
                      iconColor: AppTheme.successColor,
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: CompactBalanceDisplay(
                      title: 'Pending',
                      amount: '1,200',
                      currency: 'XLM',
                      icon: Icons.schedule,
                      iconColor: AppTheme.warningColor,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Search Bar
              CustomSearchBar(
                hintText: 'Search earnings...',
                controller: _searchController,
                onChanged: (value) {
                  setState(() {
                    _searchQuery = value;
                  });
                },
              ),
              const SizedBox(height: 24),
              
              // Earnings History
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Earnings History',
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 20,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      // TODO: Navigate to all earnings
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
              
              // Earnings List
              ..._getFilteredEarnings().map((earning) => 
                _buildEarningItem(earning)
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildEarningItem(Map<String, dynamic> earning) {
    final amount = earning['amount'];
    final currency = earning['currency'];
    final status = earning['status'];
    
    Color statusColor;
    IconData statusIcon;
    
    switch (status) {
      case 'completed':
        statusColor = AppTheme.successColor;
        statusIcon = Icons.check_circle;
        break;
      case 'pending':
        statusColor = AppTheme.warningColor;
        statusIcon = Icons.schedule;
        break;
      default:
        statusColor = AppTheme.textSecondary;
        statusIcon = Icons.info;
    }
    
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
              color: statusColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(
              statusIcon,
              color: statusColor,
              size: 20,
            ),
          ),
          const SizedBox(width: 12),
          
          // Project Details
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  earning['projectTitle'],
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  earning['clientName'],
                  style: const TextStyle(
                    color: AppTheme.textSecondary,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  earning['date'],
                  style: const TextStyle(
                    color: AppTheme.textHint,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          
          // Amount and Status
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '+$amount',
                style: TextStyle(
                  color: statusColor,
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
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  status.toUpperCase(),
                  style: TextStyle(
                    color: statusColor,
                    fontSize: 10,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  List<Map<String, dynamic>> _getFilteredEarnings() {
    final earnings = [
      {
        'projectTitle': 'Mobile Banking App',
        'clientName': 'FinanceBank',
        'amount': '4,500',
        'currency': 'XLM',
        'status': 'completed',
        'date': 'Dec 1, 2024',
      },
      {
        'projectTitle': 'E-commerce Mobile App',
        'clientName': 'TechCorp Inc.',
        'amount': '3,500',
        'currency': 'XLM',
        'status': 'pending',
        'date': 'Nov 28, 2024',
      },
      {
        'projectTitle': 'Portfolio Website',
        'clientName': 'John Designer',
        'amount': '800',
        'currency': 'XLM',
        'status': 'completed',
        'date': 'Nov 15, 2024',
      },
      {
        'projectTitle': 'Dashboard Analytics',
        'clientName': 'Analytics Pro',
        'amount': '2,200',
        'currency': 'XLM',
        'status': 'completed',
        'date': 'Oct 28, 2024',
      },
      {
        'projectTitle': 'Website Optimization',
        'clientName': 'StartupXYZ',
        'amount': '1,200',
        'currency': 'XLM',
        'status': 'pending',
        'date': 'Oct 15, 2024',
      },
    ];

    if (_searchQuery.isEmpty) return earnings;

    return earnings.where((earning) {
      return earning['projectTitle']?.toLowerCase().contains(_searchQuery.toLowerCase()) == true ||
          earning['clientName']?.toLowerCase().contains(_searchQuery.toLowerCase()) == true;
    }).toList();
  }
}
