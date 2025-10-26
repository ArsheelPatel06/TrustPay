import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:stellar_flutter_sdk/stellar_flutter_sdk.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/stellar_service.dart';
import '../constants/app_constants.dart';

class AuthProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  final StellarService _stellarService = StellarService();
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  UserModel? _user;
  KeyPair? _keyPair;
  bool _isLoading = false;
  String? _error;

  UserModel? get user => _user;
  KeyPair? get keyPair => _keyPair;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _user != null && _keyPair != null;
  String? get stellarAddress => _keyPair?.accountId;

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String? error) {
    _error = error;
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }

  // Initialize auth state on app start
  Future<void> initialize() async {
    try {
      // StellarService is now auto-initialized in constructor
      
      // Check for stored credentials
      final token = await _storage.read(key: AppConstants.userTokenKey);
      final walletSecret = await _storage.read(key: AppConstants.walletSecretKey);
      
      if (token != null && walletSecret != null) {
        // Restore keypair
        _keyPair = KeyPair.fromSecretSeed(walletSecret);
        
        // Get user profile
        final response = await _apiService.getProfile();
        if (response.isSuccess && response.data != null) {
          _user = response.data;
          notifyListeners();
        } else {
          // Token might be expired, clear storage
          await logout();
        }
      }
    } catch (e) {
      print('Error initializing auth: $e');
      await logout();
    }
  }

  // Generate new wallet
  Future<KeyPair> generateWallet() async {
    _setLoading(true);
    _setError(null);
    
    try {
      final keyPair = _stellarService.generateKeyPair();
      
      // Fund testnet account
      final funded = await _stellarService.fundTestnetAccount(keyPair.accountId);
      if (!funded) {
        throw Exception('Failed to fund testnet account');
      }
      
      return keyPair;
    } catch (e) {
      _setError('Failed to generate wallet: $e');
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  // Import wallet from secret key
  Future<KeyPair> importWallet(String secretKey) async {
    _setLoading(true);
    _setError(null);
    
    try {
      final keyPair = KeyPair.fromSecretSeed(secretKey);
      
      // Check if account exists, if not, fund it
      final exists = await _stellarService.accountExists(keyPair.accountId);
      if (!exists) {
        print('Account does not exist, funding with Friendbot...');
        final funded = await _stellarService.fundTestnetAccount(keyPair.accountId);
        if (!funded) {
          throw Exception('Failed to fund account. Please try again or use a different secret key.');
        }
        print('Account funded successfully!');
      }
      
      return keyPair;
    } catch (e) {
      _setError('Failed to import wallet: $e');
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  // Connect wallet and authenticate
  Future<bool> connectWallet(KeyPair keyPair) async {
    _setLoading(true);
    _setError(null);
    
    try {
      // For now, skip backend authentication and just connect the wallet
      print('Connecting wallet: ${keyPair.accountId}');
      
      // Store credentials
      await _storage.write(key: AppConstants.walletSecretKey, value: keyPair.secretSeed);
      await _storage.write(key: AppConstants.walletAddressKey, value: keyPair.accountId);
      
      _keyPair = keyPair;
      
      // Create a basic user model for demo purposes
      _user = UserModel(
        id: keyPair.accountId,
        name: 'Stellar User',
        email: 'user@stellar.com',
        stellarAddress: keyPair.accountId,
        reputation: 5.0,
        escrowsCreated: 0,
        escrowsCompleted: 0,
        isFreelancer: false,
        isAdmin: false,
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );
      
      notifyListeners();
      return true;
    } catch (e) {
      _setError('Failed to connect wallet: $e');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  // Update user profile
  Future<bool> updateProfile({
    String? name,
    String? email,
    bool? isFreelancer,
  }) async {
    _setLoading(true);
    _setError(null);
    
    try {
      final response = await _apiService.updateProfile(
        name: name,
        email: email,
        isFreelancer: isFreelancer,
      );
      
      if (response.isSuccess && response.data != null) {
        _user = response.data;
        notifyListeners();
        return true;
      } else {
        _setError(response.error ?? 'Failed to update profile');
        return false;
      }
    } catch (e) {
      _setError('Failed to update profile: $e');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  // Fund testnet account
  Future<bool> fundTestnetAccount() async {
    if (_keyPair == null) return false;
    
    _setLoading(true);
    _setError(null);
    
    try {
      final response = await _apiService.fundTestnetAccount(_keyPair!.accountId);
      if (response.isSuccess) {
        return true;
      } else {
        _setError(response.error ?? 'Failed to fund account');
        return false;
      }
    } catch (e) {
      _setError('Failed to fund account: $e');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  // Get wallet balance
  Future<String> getBalance({String assetCode = 'XLM'}) async {
    if (_keyPair == null) {
      print('No keypair available for balance check');
      return '0';
    }
    
    try {
      print('Fetching balance for account: ${_keyPair!.accountId}');
      final balance = await _stellarService.getBalance(_keyPair!.accountId, assetCode: assetCode);
      print('Retrieved balance: $balance $assetCode');
      return balance;
    } catch (e) {
      print('Error getting balance: $e');
      // Return demo balance for testing
      return '10000.0';
    }
  }

  // Logout
  Future<void> logout() async {
    _setLoading(true);
    
    try {
      // Clear local storage
      await _storage.deleteAll();
      
      _user = null;
      _keyPair = null;
      _error = null;
      
      notifyListeners();
    } catch (e) {
      print('Error during logout: $e');
    } finally {
      _setLoading(false);
    }
  }

  // Sign challenge for authentication
  String _signChallenge(KeyPair keyPair, String challenge) {
    final challengeBytes = Uint8List.fromList(challenge.codeUnits);
    final signature = keyPair.sign(challengeBytes);
    return signature.toString();
  }

  // Create payment transaction
  Future<String?> createPaymentTransaction({
    required String destinationId,
    required String amount,
    Asset? asset,
    String? memo,
  }) async {
    if (_keyPair == null) return null;
    
    try {
      final transaction = await _stellarService.createPaymentTransaction(
        sourceKeypair: _keyPair!,
        destinationId: destinationId,
        amount: amount,
        asset: asset,
        memo: memo,
      );
      
      return transaction?.toEnvelopeXdrBase64();
    } catch (e) {
      print('Error creating payment transaction: $e');
      return null;
    }
  }

  // Submit transaction
  Future<bool> submitTransaction(String transactionXdr) async {
    if (_keyPair == null) return false;
    
    try {
      // For now, return true for demo purposes
      // TODO: Implement proper transaction parsing and submission
      // After successful transaction, refresh balance
      await refreshBalance();
      return true;
    } catch (e) {
      print('Error submitting transaction: $e');
      return false;
    }
  }

  // Refresh balance and notify listeners
  Future<void> refreshBalance() async {
    if (_keyPair == null) return;
    
    try {
      print('Refreshing balance...');
      final newBalance = await getBalance();
      print('Balance refreshed: $newBalance XLM');
      // Notify listeners to update UI
      notifyListeners();
    } catch (e) {
      print('Error refreshing balance: $e');
    }
  }
}
