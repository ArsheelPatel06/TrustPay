import 'package:flutter/material.dart';
import '../../constants/app_theme.dart';
import '../../widgets/search_bar.dart';
import '../../widgets/project_card.dart';

class FreelancerProjectsScreen extends StatefulWidget {
  const FreelancerProjectsScreen({super.key});

  @override
  State<FreelancerProjectsScreen> createState() => _FreelancerProjectsScreenState();
}

class _FreelancerProjectsScreenState extends State<FreelancerProjectsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      body: SafeArea(
        child: Column(
          children: [
            // Header
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'My Projects',
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 24),
                  
                  // Search Bar
                  CustomSearchBar(
                    hintText: 'Search projects...',
                    controller: _searchController,
                    onChanged: (value) {
                      setState(() {
                        _searchQuery = value;
                      });
                    },
                  ),
                ],
              ),
            ),
            
            // Tabs
            Container(
              margin: const EdgeInsets.symmetric(horizontal: 24),
              decoration: BoxDecoration(
                color: AppTheme.cardColor,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: AppTheme.cardSecondaryColor,
                  width: 1,
                ),
              ),
              child: TabBar(
                controller: _tabController,
                indicator: BoxDecoration(
                  color: AppTheme.primaryColor,
                  borderRadius: BorderRadius.circular(8),
                ),
                indicatorSize: TabBarIndicatorSize.tab,
                indicatorPadding: const EdgeInsets.all(4),
                labelColor: Colors.white,
                unselectedLabelColor: AppTheme.textSecondary,
                labelStyle: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
                unselectedLabelStyle: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
                tabs: const [
                  Tab(text: 'Pending'),
                  Tab(text: 'Completed'),
                  Tab(text: 'Rejected'),
                ],
              ),
            ),
            
            // Tab Content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildProjectList(_getPendingProjects()),
                  _buildProjectList(_getCompletedProjects()),
                  _buildProjectList(_getRejectedProjects()),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildProjectList(List<Map<String, dynamic>> projects) {
    final filteredProjects = projects.where((project) {
      return _searchQuery.isEmpty ||
          project['title'].toLowerCase().contains(_searchQuery.toLowerCase()) ||
          project['clientName'].toLowerCase().contains(_searchQuery.toLowerCase());
    }).toList();

    if (filteredProjects.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.work_off_outlined,
              size: 64,
              color: AppTheme.textHint,
            ),
            const SizedBox(height: 16),
            Text(
              'No projects found',
              style: TextStyle(
                color: AppTheme.textSecondary,
                fontSize: 18,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Start looking for new opportunities',
              style: TextStyle(
                color: AppTheme.textHint,
                fontSize: 14,
              ),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(24),
      itemCount: filteredProjects.length,
      itemBuilder: (context, index) {
        final project = filteredProjects[index];
        return ProjectCard(
          title: project['title'],
          clientName: project['clientName'],
          amount: project['amount'],
          currency: project['currency'],
          status: project['status'],
          deadline: project['deadline'],
          progress: project['progress'],
          onTap: () => _showProjectDetails(project),
        );
      },
    );
  }

  List<Map<String, dynamic>> _getPendingProjects() {
    return [
      {
        'title': 'E-commerce Mobile App',
        'clientName': 'TechCorp Inc.',
        'amount': '3,500',
        'currency': 'XLM',
        'status': 'active',
        'deadline': 'Dec 20, 2024',
        'progress': 0.75,
      },
      {
        'title': 'Website Optimization',
        'clientName': 'StartupXYZ',
        'amount': '1,200',
        'currency': 'XLM',
        'status': 'active',
        'deadline': 'Dec 18, 2024',
        'progress': 0.45,
      },
      {
        'title': 'API Development',
        'clientName': 'DataCorp',
        'amount': '2,800',
        'currency': 'XLM',
        'status': 'pending',
        'deadline': 'Dec 25, 2024',
        'progress': 0.0,
      },
    ];
  }

  List<Map<String, dynamic>> _getCompletedProjects() {
    return [
      {
        'title': 'Mobile Banking App',
        'clientName': 'FinanceBank',
        'amount': '4,500',
        'currency': 'XLM',
        'status': 'completed',
        'deadline': 'Nov 30, 2024',
        'progress': 1.0,
      },
      {
        'title': 'Portfolio Website',
        'clientName': 'John Designer',
        'amount': '800',
        'currency': 'XLM',
        'status': 'completed',
        'deadline': 'Nov 15, 2024',
        'progress': 1.0,
      },
      {
        'title': 'Dashboard Analytics',
        'clientName': 'Analytics Pro',
        'amount': '2,200',
        'currency': 'XLM',
        'status': 'completed',
        'deadline': 'Oct 28, 2024',
        'progress': 1.0,
      },
    ];
  }

  List<Map<String, dynamic>> _getRejectedProjects() {
    return [
      {
        'title': 'Social Media App',
        'clientName': 'SocialTech',
        'amount': '3,000',
        'currency': 'XLM',
        'status': 'rejected',
        'deadline': 'Nov 10, 2024',
        'progress': 0.6,
      },
    ];
  }

  void _showProjectDetails(Map<String, dynamic> project) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: AppTheme.cardColor,
          title: Text(
            project['title'],
            style: const TextStyle(color: AppTheme.textPrimary),
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Client: ${project['clientName']}',
                style: const TextStyle(color: AppTheme.textSecondary),
              ),
              const SizedBox(height: 8),
              Text(
                'Amount: ${project['amount']} ${project['currency']}',
                style: const TextStyle(color: AppTheme.textSecondary),
              ),
              const SizedBox(height: 8),
              Text(
                'Status: ${project['status'].toUpperCase()}',
                style: const TextStyle(color: AppTheme.textSecondary),
              ),
              const SizedBox(height: 8),
              Text(
                'Deadline: ${project['deadline']}',
                style: const TextStyle(color: AppTheme.textSecondary),
              ),
              if (project['progress'] > 0) ...[
                const SizedBox(height: 8),
                Text(
                  'Progress: ${(project['progress'] * 100).toInt()}%',
                  style: const TextStyle(color: AppTheme.textSecondary),
                ),
              ],
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Close'),
            ),
            if (project['status'] == 'active')
              ElevatedButton(
                onPressed: () {
                  Navigator.pop(context);
                  _showSubmitWorkDialog(project);
                },
                child: const Text('Submit Work'),
              ),
          ],
        );
      },
    );
  }

  void _showSubmitWorkDialog(Map<String, dynamic> project) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: AppTheme.cardColor,
          title: const Text(
            'Submit Work',
            style: TextStyle(color: AppTheme.textPrimary),
          ),
          content: const Text(
            'Work submission feature coming soon!',
            style: TextStyle(color: AppTheme.textSecondary),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('OK'),
            ),
          ],
        );
      },
    );
  }
}
