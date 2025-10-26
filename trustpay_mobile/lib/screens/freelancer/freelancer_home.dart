import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../constants/app_theme.dart';
import '../../widgets/balance_display.dart';
import '../../widgets/stats_card.dart';
import '../../widgets/action_button_grid.dart';
import '../../widgets/project_card.dart';
import '../../providers/auth_provider.dart';

class FreelancerHomeScreen extends StatelessWidget {
  const FreelancerHomeScreen({super.key});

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
                        'Welcome Back',
                        style: TextStyle(
                          color: AppTheme.textSecondary,
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Sarah Johnson',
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
              
              // Earnings Display
              Consumer<AuthProvider>(
                builder: (context, authProvider, child) {
                  return FutureBuilder<String>(
                    future: authProvider.getBalance(),
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.waiting) {
                        return const BalanceDisplay(
                          balance: 'Loading...',
                          currency: 'XLM',
                          subtitle: 'Total Earnings',
                        );
                      }
                      final balance = snapshot.data ?? '0';
                      return BalanceDisplay(
                        balance: balance,
                        currency: 'XLM',
                        subtitle: 'Total Earnings',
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
                    icon: Icons.search,
                    label: 'Find Projects',
                    onTap: () {
                      // TODO: Navigate to project search
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Find Projects coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.primaryColor,
                  ),
                  ActionButtonData(
                    icon: Icons.upload_file,
                    label: 'Submit Work',
                    onTap: () {
                      // TODO: Navigate to work submission
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Submit Work coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.secondaryColor,
                    iconColor: AppTheme.backgroundColor,
                  ),
                  ActionButtonData(
                    icon: Icons.chat_bubble_outline,
                    label: 'Messages',
                    onTap: () {
                      // TODO: Navigate to messages
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Messages coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.accentColor,
                  ),
                  ActionButtonData(
                    icon: Icons.help_outline,
                    label: 'Help',
                    onTap: () {
                      // TODO: Navigate to help
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Help coming soon')),
                      );
                    },
                    backgroundColor: AppTheme.successColor,
                  ),
                ],
              ),
              const SizedBox(height: 32),
              
              // Statistics
              const Text(
                'Statistics',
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
                    title: 'Pending Projects',
                    value: '3',
                    icon: Icons.pending_actions,
                    gradientColors: AppTheme.yellowGradient,
                    onTap: () {
                      // TODO: Navigate to pending projects
                    },
                  ),
                  StatsCardData(
                    title: 'Completed',
                    value: '18',
                    subtitle: 'Projects',
                    icon: Icons.check_circle_outline,
                    gradientColors: AppTheme.cyanGradient,
                    onTap: () {
                      // TODO: Navigate to completed projects
                    },
                  ),
                  StatsCardData(
                    title: 'Cancelled',
                    value: '2',
                    subtitle: 'Projects',
                    icon: Icons.cancel_outlined,
                    iconColor: AppTheme.errorColor,
                    onTap: () {
                      // TODO: Navigate to cancelled projects
                    },
                  ),
                  StatsCardData(
                    title: 'Success Rate',
                    value: '94%',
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
              
              // Active Projects
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Active Projects',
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
                title: 'E-commerce Mobile App',
                clientName: 'TechCorp Inc.',
                amount: '3,500',
                currency: 'XLM',
                status: 'active',
                deadline: 'Dec 20, 2024',
                progress: 0.75,
                onTap: () {
                  // TODO: Navigate to project details
                },
              ),
              
              ProjectCard(
                title: 'Website Optimization',
                clientName: 'StartupXYZ',
                amount: '1,200',
                currency: 'XLM',
                status: 'active',
                deadline: 'Dec 18, 2024',
                progress: 0.45,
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
