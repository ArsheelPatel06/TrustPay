import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'constants/app_theme.dart';
import 'constants/app_constants.dart';
import 'providers/auth_provider.dart';
import 'screens/landing/landing_page.dart';
import 'screens/auth/user_type_selection.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/client_signup.dart';
import 'screens/auth/freelancer_signup.dart';
import 'screens/client/client_dashboard.dart';
import 'screens/freelancer/freelancer_dashboard.dart';
import 'screens/wallet/wallet_functionality_screen.dart';
import 'screens/projects/create_project_screen.dart';
import 'screens/projects/client_projects_screen.dart';
import 'screens/projects/freelancer_projects_screen.dart';
import 'widgets/loading_overlay.dart';

void main() {
  runApp(const TrustPayApp());
}

class TrustPayApp extends StatelessWidget {
  const TrustPayApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
      ],
      child: MaterialApp(
        title: AppConstants.appName,
        theme: AppTheme.darkTheme,
        debugShowCheckedModeBanner: false,
        home: const AppInitializer(),
        routes: {
          '/landing': (context) => const LandingPage(),
          '/user-type-selection': (context) => const UserTypeSelectionScreen(),
          '/login': (context) => const LoginScreen(),
          '/client-signup': (context) => const ClientSignupScreen(),
          '/freelancer-signup': (context) => const FreelancerSignupScreen(),
          '/client-dashboard': (context) => const ClientDashboard(),
          '/freelancer-dashboard': (context) => const FreelancerDashboard(),
          '/wallet-functionality': (context) => const WalletFunctionalityScreen(),
          '/create-project': (context) => const CreateProjectScreen(),
          '/client-projects': (context) => const ClientProjectsScreen(),
          '/freelancer-projects': (context) => const FreelancerProjectsScreen(),
        },
      ),
    );
  }
}

class AppInitializer extends StatefulWidget {
  const AppInitializer({Key? key}) : super(key: key);

  @override
  State<AppInitializer> createState() => _AppInitializerState();
}

class _AppInitializerState extends State<AppInitializer> {
  @override
  void initState() {
    super.initState();
    // Navigate to landing page immediately
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (context) => const LandingPage()),
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 100,
              height: 100,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: AppTheme.cyanGradient,
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.account_balance_wallet,
                color: Colors.white,
                size: 50,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              AppConstants.appName,
              style: const TextStyle(
                color: AppTheme.textPrimary,
                fontSize: 32,
                fontWeight: FontWeight.bold,
                letterSpacing: -0.5,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Secure Escrow on Stellar',
              style: TextStyle(
                color: AppTheme.textSecondary,
                fontSize: 16,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 40),
            const CustomLoadingIndicator(
              text: 'Initializing...',
              size: 40,
            ),
          ],
        ),
      ),
    );
  }
}
