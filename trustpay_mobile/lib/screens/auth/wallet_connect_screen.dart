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
import '../home/home_screen.dart';

class WalletConnectScreen extends StatefulWidget {
  const WalletConnectScreen({Key? key}) : super(key: key);

  @override
  State<WalletConnectScreen> createState() => _WalletConnectScreenState();
}

class _WalletConnectScreenState extends State<WalletConnectScreen> {
  final _secretKeyController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _obscureSecretKey = true;
  KeyPair? _generatedKeyPair;

  @override
  void dispose() {
    _secretKeyController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: LoadingOverlay(
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(AppConstants.defaultPadding),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const SizedBox(height: 40),
                _buildHeader(),
                const SizedBox(height: 40),
                Expanded(
                  child: SingleChildScrollView(
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          _buildWalletOptions(),
                          const SizedBox(height: 30),
                          _buildImportWalletSection(),
                          const SizedBox(height: 20),
                          _buildConnectButton(),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      children: [
        Container(
          width: 80,
          height: 80,
          decoration: BoxDecoration(
            color: AppTheme.primaryColor,
            borderRadius: BorderRadius.circular(40),
          ),
          child: const Icon(
            Icons.account_balance_wallet,
            color: Colors.white,
            size: 40,
          ),
        ),
        const SizedBox(height: 20),
        Text(
          'Connect Your Stellar Wallet',
          style: Theme.of(context).textTheme.headlineMedium,
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 10),
        Text(
          'Connect your Stellar wallet to start using TrustPay for secure escrow transactions.',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
            color: AppTheme.textSecondary,
          ),
          textAlign: TextAlign.center,
        ),
      ],
    );
  }

  Widget _buildWalletOptions() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Wallet Options',
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 16),
        _buildWalletOptionCard(
          title: 'Generate New Wallet',
          subtitle: 'Create a new Stellar wallet for testnet',
          icon: Icons.add_circle_outline,
          onTap: _generateNewWallet,
        ),
        const SizedBox(height: 12),
        _buildWalletOptionCard(
          title: 'Import Existing Wallet',
          subtitle: 'Use your existing Stellar secret key',
          icon: Icons.file_download_outlined,
          onTap: () {
            // Scroll to import section
          },
        ),
      ],
    );
  }

  Widget _buildWalletOptionCard({
    required String title,
    required String subtitle,
    required IconData icon,
    required VoidCallback onTap,
  }) {
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppConstants.defaultRadius),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AppTheme.primaryColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(24),
                ),
                child: Icon(
                  icon,
                  color: AppTheme.primaryColor,
                  size: 24,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      subtitle,
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
              const Icon(
                Icons.arrow_forward_ios,
                size: 16,
                color: AppTheme.textSecondary,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildImportWalletSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Import Wallet',
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 16),
        CustomTextField(
          controller: _secretKeyController,
          label: 'Stellar Secret Key',
          hintText: 'Enter your Stellar secret key (starts with S)',
          obscureText: _obscureSecretKey,
          maxLines: 2,
          validator: _validateSecretKey,
          suffixIcon: IconButton(
            icon: Icon(
              _obscureSecretKey ? Icons.visibility : Icons.visibility_off,
            ),
            onPressed: () {
              setState(() {
                _obscureSecretKey = !_obscureSecretKey;
              });
            },
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: _pasteFromClipboard,
                icon: const Icon(Icons.paste, size: 18),
                label: const Text('Paste'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: _clearSecretKey,
                icon: const Icon(Icons.clear, size: 18),
                label: const Text('Clear'),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildConnectButton() {
    return Consumer<AuthProvider>(
      builder: (context, authProvider, child) {
        return CustomButton(
          text: 'Connect Wallet',
          onPressed: _connectWallet,
          isLoading: authProvider.isLoading,
          enabled: _canConnect(),
        );
      },
    );
  }

  bool _canConnect() {
    return _generatedKeyPair != null || _secretKeyController.text.isNotEmpty;
  }

  String? _validateSecretKey(String? value) {
    if (value == null || value.isEmpty) {
      return null; // Optional when using generated wallet
    }
    
    if (!value.startsWith('S') || value.length != 56) {
      return 'Invalid secret key format';
    }
    
    try {
      KeyPair.fromSecretSeed(value);
      return null;
    } catch (e) {
      return 'Invalid secret key';
    }
  }

  Future<void> _generateNewWallet() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    
    try {
      final keyPair = await authProvider.generateWallet();
      setState(() {
        _generatedKeyPair = keyPair;
      });
      
      _showGeneratedWalletDialog(keyPair);
    } catch (e) {
      _showErrorSnackBar('Failed to generate wallet: $e');
    }
  }

  void _showGeneratedWalletDialog(KeyPair keyPair) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        title: const Text('New Wallet Generated'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Your new Stellar wallet has been generated and funded with testnet XLM. Please save your secret key securely:',
              style: TextStyle(fontSize: 14),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Public Key:', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  SelectableText(
                    keyPair.accountId,
                    style: const TextStyle(fontSize: 12, fontFamily: 'monospace'),
                  ),
                  const SizedBox(height: 12),
                  const Text('Secret Key:', style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  SelectableText(
                    keyPair.secretSeed,
                    style: const TextStyle(fontSize: 12, fontFamily: 'monospace'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              '⚠️ Keep your secret key safe! Anyone with access to it can control your wallet.',
              style: TextStyle(
                color: Colors.red,
                fontSize: 12,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Clipboard.setData(ClipboardData(text: keyPair.secretSeed));
              Navigator.of(context).pop();
              _showSuccessSnackBar('Secret key copied to clipboard');
            },
            child: const Text('Copy & Continue'),
          ),
        ],
      ),
    );
  }

  Future<void> _pasteFromClipboard() async {
    final clipboardData = await Clipboard.getData(Clipboard.kTextPlain);
    if (clipboardData?.text != null) {
      setState(() {
        _secretKeyController.text = clipboardData!.text!;
      });
    }
  }

  void _clearSecretKey() {
    setState(() {
      _secretKeyController.clear();
      _generatedKeyPair = null;
    });
  }

  Future<void> _connectWallet() async {
    if (!_formKey.currentState!.validate() && _generatedKeyPair == null) {
      return;
    }

    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    KeyPair? keyPair = _generatedKeyPair;

    // If no generated wallet, try to import from secret key
    if (keyPair == null && _secretKeyController.text.isNotEmpty) {
      try {
        keyPair = await authProvider.importWallet(_secretKeyController.text);
      } catch (e) {
        _showErrorSnackBar('Failed to import wallet: $e');
        return;
      }
    }

    if (keyPair == null) {
      _showErrorSnackBar('No wallet to connect');
      return;
    }

    // Connect wallet
    final success = await authProvider.connectWallet(keyPair);
    if (success) {
      _navigateToHome();
    } else {
      _showErrorSnackBar(authProvider.error ?? 'Failed to connect wallet');
    }
  }

  void _navigateToHome() {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (context) => const HomeScreen()),
    );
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
}
