import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../constants/app_theme.dart';
import '../../widgets/balance_display.dart';
import '../../widgets/stats_card.dart';
import '../../widgets/action_button_grid.dart';
import '../../widgets/project_card.dart';
import '../../providers/auth_provider.dart';

class ClientHomeScreen extends StatelessWidget {
  const ClientHomeScreen({super.key});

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
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Good Morning',
                        style: TextStyle(
                          color: AppTheme.textSecondary,
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'John Doe',
                        style: TextStyle(
                          color: AppTheme.textPrimary,
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppTheme.cardColor,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: AppTheme.cardSecondaryColor,
                        width: 1,
                      ),
                    ),
                    child: Stack(
                      children: [
                        const Icon(
                          Icons.notifications_outlined,
                          color: AppTheme.textSecondary,
                          size: 24,
                        ),
                        Positioned(
                          right: 0,
                          top: 0,
                          child: Container(
                            width: 8,
                            height: 8,
                            decoration: const BoxDecoration(
                              color: AppTheme.errorColor,
                              shape: BoxShape.circle,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Balance Display
              Consumer<AuthProvider>(
                builder: (context, authProvider, child) {
                  return FutureBuilder<String>(
                    future: authProvider.getBalance(),
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.waiting) {
                        return const BalanceDisplay(
                          balance: 'Loading...',
                          currency: 'XLM',
                          subtitle: 'Available Balance',
                        );
                      }
                      final balance = snapshot.data ?? '0';
                      return BalanceDisplay(
                        balance: balance,
                        currency: 'XLM',
                        subtitle: 'Available Balance',
                      );
                    },
                  );
                },
              ),
              const SizedBox(height: 32),
              
              // Quick Actions
              const Text(
                'Quick Actions',
                style: TextStyle(
                  color: AppTheme.textPrimary,
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 16),
              
              QuickActionRow(
                actions: [
                  ActionButtonData(
                    icon: Icons.add_circle_outline,
                    label: 'Create Project',
                    onTap: () {
                      // TODO: Navigate to create project
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Create Project coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.primaryColor,
                  ),
                  ActionButtonData(
                    icon: Icons.search,
                    label: 'Find Freelancer',
                    onTap: () {
                      // TODO: Navigate to freelancer search
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Find Freelancer coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.secondaryColor,
                    iconColor: AppTheme.backgroundColor,
                  ),
                  ActionButtonData(
                    icon: Icons.history,
                    label: 'History',
                    onTap: () {
                      // TODO: Navigate to transaction history
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('History coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.accentColor,
                  ),
                  ActionButtonData(
                    icon: Icons.support_agent,
                    label: 'Support',
                    onTap: () {
                      // TODO: Navigate to support
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Support coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.successColor,
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Statistics
              const Text(
                'Overview',
                style: TextStyle(
                  color: AppTheme.textPrimary,
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 16),
              
              StatsGrid(
                stats: [
                  StatsCardData(
                    title: 'Active Projects',
                    value: '5',
                    icon: Icons.work_outline,
                    gradientColors: AppTheme.cyanGradient,
                    onTap: () {
                      // TODO: Navigate to active projects
                    },
                  ),
                  StatsCardData(
                    title: 'Total Spent',
                    value: '\$12,450',
                    subtitle: 'This month',
                    icon: Icons.trending_up,
                    gradientColors: AppTheme.yellowGradient,
                    onTap: () {
                      // TODO: Navigate to spending details
                    },
                  ),
                  StatsCardData(
                    title: 'Completed',
                    value: '23',
                    subtitle: 'Projects',
                    icon: Icons.check_circle_outline,
                    iconColor: AppTheme.successColor,
                    onTap: () {
                      // TODO: Navigate to completed projects
                    },
                  ),
                  StatsCardData(
                    title: 'Reputation',
                    value: '4.8',
                    subtitle: 'Rating',
                    icon: Icons.star_outline,
                    iconColor: AppTheme.warningColor,
                    onTap: () {
                      // TODO: Navigate to reputation details
                    },
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Recent Projects
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Recent Projects',
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 20,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      // TODO: Navigate to all projects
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
              
              // Project Cards
              ProjectCard(
                title: 'Mobile App Development',
                clientName: 'TechCorp Inc.',
                amount: '2,500',
                currency: 'XLM',
                status: 'active',
                deadline: 'Dec 15, 2024',
                progress: 0.65,
                onTap: () {
                  // TODO: Navigate to project details
                },
              ),
              
              ProjectCard(
                title: 'Website Redesign',
                clientName: 'Design Studio',
                amount: '1,800',
                currency: 'XLM',
                status: 'pending',
                deadline: 'Dec 20, 2024',
                progress: 0.0,
                onTap: () {
                  // TODO: Navigate to project details
                },
              ),
              
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }
}
