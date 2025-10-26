class AppConstants {
  // App Info
  static const String appName = 'TrustPay';
  static const String appVersion = '1.0.0';
  
  // API Configuration
  static const String baseUrl = 'http://localhost:3000/api';
  
  // Stellar Configuration
  static const String stellarNetwork = 'testnet';
  static const String stellarHorizonUrl = 'https://horizon-testnet.stellar.org';
  
  // Storage Keys
  static const String userTokenKey = 'user_token';
  static const String userDataKey = 'user_data';
  static const String walletAddressKey = 'wallet_address';
  static const String walletSecretKey = 'wallet_secret';
  
  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultRadius = 12.0;
  static const double buttonHeight = 48.0;
  
  // Colors
  static const int primaryColorValue = 0xFF2196F3;
  static const int accentColorValue = 0xFF03DAC6;
  static const int errorColorValue = 0xFFB00020;
  static const int successColorValue = 0xFF4CAF50;
  static const int warningColorValue = 0xFFFF9800;
  
  // Animation Durations
  static const Duration shortAnimation = Duration(milliseconds: 200);
  static const Duration mediumAnimation = Duration(milliseconds: 400);
  static const Duration longAnimation = Duration(milliseconds: 600);
  
  // Escrow Status
  static const String statusPending = 'pending';
  static const String statusFunded = 'funded';
  static const String statusWorkSubmitted = 'work_submitted';
  static const String statusCompleted = 'completed';
  static const String statusDisputed = 'disputed';
  static const String statusCancelled = 'cancelled';
  
  // File Upload
  static const int maxFileSize = 10 * 1024 * 1024; // 10MB
  static const List<String> allowedFileTypes = [
    'pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'zip', 'rar'
  ];
  
  // Validation
  static const int minPasswordLength = 8;
  static const int maxDescriptionLength = 500;
  static const int maxTitleLength = 100;
}
