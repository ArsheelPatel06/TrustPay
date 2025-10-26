import 'package:dio/dio.dart';
import '../models/project_model.dart';
import '../constants/app_constants.dart';

class ProjectService {
  static final ProjectService _instance = ProjectService._internal();
  factory ProjectService() => _instance;
  ProjectService._internal() {
    _initialize();
  }

  late Dio _dio;

  void _initialize() {
    _dio = Dio(BaseOptions(
      baseUrl: AppConstants.baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
      },
    ));
  }

  // Create a new project
  Future<ProjectModel> createProject({
    required String title,
    required String description,
    required double budget,
    required String category,
    required List<String> skills,
    required DateTime deadline,
    Map<String, dynamic>? requirements,
  }) async {
    try {
      // For demo purposes, create a local project without API call
      final project = ProjectModel(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        title: title,
        description: description,
        clientId: 'current_user_id', // This would come from auth
        budget: budget,
        currency: 'XLM',
        status: 'open',
        category: category,
        skills: skills,
        deadline: deadline,
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
        attachments: [],
        requirements: requirements,
      );

      print('Project created: ${project.title}');
      return project;
    } catch (e) {
      print('Error creating project: $e');
      rethrow;
    }
  }

  // Get all projects
  Future<List<ProjectModel>> getAllProjects() async {
    try {
      // For demo purposes, return sample projects
      return _getSampleProjects();
    } catch (e) {
      print('Error getting projects: $e');
      return [];
    }
  }

  // Get projects by client
  Future<List<ProjectModel>> getClientProjects(String clientId) async {
    try {
      final allProjects = await getAllProjects();
      return allProjects.where((project) => project.clientId == clientId).toList();
    } catch (e) {
      print('Error getting client projects: $e');
      return [];
    }
  }

  // Get available projects for freelancers
  Future<List<ProjectModel>> getAvailableProjects() async {
    try {
      final allProjects = await getAllProjects();
      return allProjects.where((project) => project.status == 'open').toList();
    } catch (e) {
      print('Error getting available projects: $e');
      return [];
    }
  }

  // Apply to project
  Future<bool> applyToProject(String projectId, String freelancerId) async {
    try {
      print('Freelancer $freelancerId applied to project $projectId');
      return true;
    } catch (e) {
      print('Error applying to project: $e');
      return false;
    }
  }

  // Get sample projects for demo
  List<ProjectModel> _getSampleProjects() {
    return [
      ProjectModel(
        id: '1',
        title: 'E-commerce Website Development',
        description: 'Need a modern e-commerce website with payment integration and admin dashboard.',
        clientId: 'client_1',
        budget: 5000.0,
        currency: 'XLM',
        status: 'open',
        category: 'Web Development',
        skills: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        deadline: DateTime.now().add(Duration(days: 30)),
        createdAt: DateTime.now().subtract(Duration(days: 2)),
        updatedAt: DateTime.now().subtract(Duration(days: 2)),
        attachments: [],
      ),
      ProjectModel(
        id: '2',
        title: 'Mobile App UI/UX Design',
        description: 'Design a modern mobile app interface for a fintech application.',
        clientId: 'client_2',
        budget: 2500.0,
        currency: 'XLM',
        status: 'open',
        category: 'Design',
        skills: ['Figma', 'UI/UX', 'Mobile Design', 'Prototyping'],
        deadline: DateTime.now().add(Duration(days: 14)),
        createdAt: DateTime.now().subtract(Duration(days: 1)),
        updatedAt: DateTime.now().subtract(Duration(days: 1)),
        attachments: [],
      ),
      ProjectModel(
        id: '3',
        title: 'Blockchain Smart Contract',
        description: 'Develop a smart contract for token distribution and staking rewards.',
        clientId: 'client_3',
        budget: 8000.0,
        currency: 'XLM',
        status: 'in_progress',
        category: 'Blockchain',
        skills: ['Solidity', 'Web3', 'Ethereum', 'Smart Contracts'],
        deadline: DateTime.now().add(Duration(days: 45)),
        createdAt: DateTime.now().subtract(Duration(days: 5)),
        updatedAt: DateTime.now().subtract(Duration(days: 1)),
        attachments: [],
        freelancerId: 'freelancer_1',
      ),
      ProjectModel(
        id: '4',
        title: 'Data Analysis Dashboard',
        description: 'Create a comprehensive dashboard for analyzing sales data and KPIs.',
        clientId: 'client_4',
        budget: 3500.0,
        currency: 'XLM',
        status: 'completed',
        category: 'Data Science',
        skills: ['Python', 'Pandas', 'Matplotlib', 'SQL'],
        deadline: DateTime.now().subtract(Duration(days: 5)),
        createdAt: DateTime.now().subtract(Duration(days: 20)),
        updatedAt: DateTime.now().subtract(Duration(days: 5)),
        attachments: [],
        freelancerId: 'freelancer_2',
      ),
    ];
  }
}
