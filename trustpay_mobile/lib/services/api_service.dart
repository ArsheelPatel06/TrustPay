import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/app_constants.dart';
import '../models/user_model.dart';
import '../models/escrow_model.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal() {
    _initialize();
  }

  late Dio _dio;
  final _storage = const FlutterSecureStorage();

  void _initialize() {
    _dio = Dio(BaseOptions(
      baseUrl: AppConstants.baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
      },
    ));

    // Add interceptors
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        // Add auth token if available
        final token = await _storage.read(key: AppConstants.userTokenKey);
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        print('Request: ${options.method} ${options.path}');
        handler.next(options);
      },
      onResponse: (response, handler) {
        print('Response: ${response.statusCode} ${response.requestOptions.path}');
        handler.next(response);
      },
      onError: (error, handler) {
        print('Error: ${error.response?.statusCode} ${error.requestOptions.path}');
        print('Error message: ${error.message}');
        handler.next(error);
      },
    ));
  }

  // Auth endpoints
  Future<ApiResponse<Map<String, dynamic>>> getChallenge(String stellarAddress) async {
    try {
      final response = await _dio.get('/auth/challenge/$stellarAddress');
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> verifySignature({
    required String stellarAddress,
    required String signature,
    required String challenge,
  }) async {
    try {
      final response = await _dio.post('/auth/verify', data: {
        'stellarAddress': stellarAddress,
        'signature': signature,
        'challenge': challenge,
      });
      
      // Store token
      if (response.data['token'] != null) {
        await _storage.write(key: AppConstants.userTokenKey, value: response.data['token']);
      }
      
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<UserModel>> getProfile() async {
    try {
      final response = await _dio.get('/auth/profile');
      final user = UserModel.fromJson(response.data['user']);
      return ApiResponse.success(user);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<UserModel>> updateProfile({
    String? name,
    String? email,
    bool? isFreelancer,
  }) async {
    try {
      final data = <String, dynamic>{};
      if (name != null) data['name'] = name;
      if (email != null) data['email'] = email;
      if (isFreelancer != null) data['isFreelancer'] = isFreelancer;

      final response = await _dio.put('/auth/profile', data: data);
      final user = UserModel.fromJson(response.data['user']);
      return ApiResponse.success(user);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> fundTestnetAccount(String stellarAddress) async {
    try {
      final response = await _dio.post('/auth/fund-testnet', data: {
        'stellarAddress': stellarAddress,
      });
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  // Escrow endpoints
  Future<ApiResponse<EscrowModel>> createEscrow({
    required String freelancerAddress,
    required double amount,
    required String currency,
    required String title,
    required String description,
    required DateTime deadline,
  }) async {
    try {
      final response = await _dio.post('/escrow', data: {
        'freelancerAddress': freelancerAddress,
        'amount': amount,
        'currency': currency,
        'title': title,
        'description': description,
        'deadline': deadline.toIso8601String(),
      });
      final escrow = EscrowModel.fromJson(response.data['escrow']);
      return ApiResponse.success(escrow);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<List<EscrowModel>>> getEscrows({
    String? status,
    String? type, // 'client' or 'freelancer'
  }) async {
    try {
      final queryParams = <String, dynamic>{};
      if (status != null) queryParams['status'] = status;
      if (type != null) queryParams['type'] = type;

      final response = await _dio.get('/escrow', queryParameters: queryParams);
      final escrows = (response.data['escrows'] as List)
          .map((json) => EscrowModel.fromJson(json))
          .toList();
      return ApiResponse.success(escrows);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<EscrowModel>> getEscrow(String escrowId) async {
    try {
      final response = await _dio.get('/escrow/$escrowId');
      final escrow = EscrowModel.fromJson(response.data['escrow']);
      return ApiResponse.success(escrow);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> fundEscrow({
    required String escrowId,
    required String transactionXdr,
  }) async {
    try {
      final response = await _dio.post('/escrow/$escrowId/fund', data: {
        'transactionXdr': transactionXdr,
      });
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> submitWork({
    required String escrowId,
    required String description,
    required File workFile,
  }) async {
    try {
      final formData = FormData.fromMap({
        'description': description,
        'workFile': await MultipartFile.fromFile(
          workFile.path,
          filename: workFile.path.split('/').last,
        ),
      });

      final response = await _dio.post('/escrow/$escrowId/submit-work', data: formData);
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> approveWork({
    required String escrowId,
    required String transactionXdr,
  }) async {
    try {
      final response = await _dio.post('/escrow/$escrowId/approve', data: {
        'transactionXdr': transactionXdr,
      });
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> initiateDispute({
    required String escrowId,
    required String reason,
    File? evidenceFile,
  }) async {
    try {
      final formData = FormData.fromMap({
        'reason': reason,
        if (evidenceFile != null)
          'evidenceFile': await MultipartFile.fromFile(
            evidenceFile.path,
            filename: evidenceFile.path.split('/').last,
          ),
      });

      final response = await _dio.post('/escrow/$escrowId/dispute', data: formData);
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  // Admin endpoints
  Future<ApiResponse<Map<String, dynamic>>> getStats() async {
    try {
      final response = await _dio.get('/admin/stats');
      return ApiResponse.success(response.data);
    } catch (e) {
      return ApiResponse.error(_handleError(e));
    }
  }

  // Utility methods
  Future<void> logout() async {
    await _storage.delete(key: AppConstants.userTokenKey);
    await _storage.delete(key: AppConstants.userDataKey);
  }

  Future<String?> getStoredToken() async {
    return await _storage.read(key: AppConstants.userTokenKey);
  }

  String _handleError(dynamic error) {
    if (error is DioException) {
      if (error.response?.data != null) {
        final data = error.response!.data;
        if (data is Map<String, dynamic> && data['message'] != null) {
          return data['message'];
        }
      }
      
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.receiveTimeout:
          return 'Connection timeout. Please check your internet connection.';
        case DioExceptionType.connectionError:
          return 'Connection error. Please check your internet connection.';
        case DioExceptionType.badResponse:
          return 'Server error. Please try again later.';
        default:
          return 'An unexpected error occurred.';
      }
    }
    return error.toString();
  }
}

class ApiResponse<T> {
  final T? data;
  final String? error;
  final bool isSuccess;

  ApiResponse.success(this.data) : error = null, isSuccess = true;
  ApiResponse.error(this.error) : data = null, isSuccess = false;
}
