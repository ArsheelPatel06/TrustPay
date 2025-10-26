import 'package:flutter/material.dart';
import '../../constants/app_theme.dart';
import '../../widgets/search_bar.dart';
import '../../widgets/project_card.dart';
import '../../widgets/custom_button.dart';

class ClientProjectsScreen extends StatefulWidget {
  const ClientProjectsScreen({super.key});

  @override
  State<ClientProjectsScreen> createState() => _ClientProjectsScreenState();
}

class _ClientProjectsScreenState extends State<ClientProjectsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedFilter = 'All';

  final List<String> _filters = ['All', 'Active', 'Pending', 'Completed', 'Disputed'];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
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
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'My Projects',
                        style: TextStyle(
                          color: AppTheme.textPrimary,
                          fontSize: 28,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Container(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: AppTheme.cyanGradient,
                            begin: Alignment.centerLeft,
                            end: Alignment.centerRight,
                          ),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Material(
                          color: Colors.transparent,
                          child: InkWell(
                            onTap: _showCreateProjectDialog,
                            borderRadius: BorderRadius.circular(12),
                            child: const Padding(
                              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    Icons.add,
                                    color: Colors.white,
                                    size: 20,
                                  ),
                                  SizedBox(width: 4),
                                  Text(
                                    'Create',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 14,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  
                  // Search Bar
                  SearchBarWithFilters(
                    hintText: 'Search projects...',
                    controller: _searchController,
                    onChanged: (value) {
                      setState(() {
                        _searchQuery = value;
                      });
                    },
                    filters: _filters.map((filter) => FilterChip(
                      label: Text(filter),
                      selected: _selectedFilter == filter,
                      onSelected: (selected) {
                        setState(() {
                          _selectedFilter = filter;
                        });
                      },
                    )).toList(),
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
                  Tab(text: 'All'),
                  Tab(text: 'Active'),
                  Tab(text: 'Pending'),
                  Tab(text: 'Completed'),
                ],
              ),
            ),
            
            // Tab Content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildProjectList(_getAllProjects()),
                  _buildProjectList(_getActiveProjects()),
                  _buildProjectList(_getPendingProjects()),
                  _buildProjectList(_getCompletedProjects()),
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
      final matchesSearch = _searchQuery.isEmpty ||
          project['title'].toLowerCase().contains(_searchQuery.toLowerCase()) ||
          project['freelancerName'].toLowerCase().contains(_searchQuery.toLowerCase());
      
      final matchesFilter = _selectedFilter == 'All' ||
          project['status'].toLowerCase() == _selectedFilter.toLowerCase();
      
      return matchesSearch && matchesFilter;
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
              'Create your first project to get started',
              style: TextStyle(
                color: AppTheme.textHint,
                fontSize: 14,
              ),
            ),
            const SizedBox(height: 24),
            CustomButton(
              text: 'Create Project',
              onPressed: _showCreateProjectDialog,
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
          clientName: project['freelancerName'],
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

  List<Map<String, dynamic>> _getAllProjects() {
    return [
      {
        'title': 'Mobile App Development',
        'freelancerName': 'Sarah Johnson',
        'amount': '2,500',
        'currency': 'XLM',
        'status': 'active',
        'deadline': 'Dec 15, 2024',
        'progress': 0.65,
      },
      {
        'title': 'Website Redesign',
        'freelancerName': 'Mike Chen',
        'amount': '1,800',
        'currency': 'XLM',
        'status': 'pending',
        'deadline': 'Dec 20, 2024',
        'progress': 0.0,
      },
      {
        'title': 'Logo Design',
        'freelancerName': 'Emma Wilson',
        'amount': '500',
        'currency': 'XLM',
        'status': 'completed',
        'deadline': 'Nov 30, 2024',
        'progress': 1.0,
      },
      {
        'title': 'E-commerce Platform',
        'freelancerName': 'Alex Rodriguez',
        'amount': '5,000',
        'currency': 'XLM',
        'status': 'active',
        'deadline': 'Jan 15, 2025',
        'progress': 0.3,
      },
    ];
  }

  List<Map<String, dynamic>> _getActiveProjects() {
    return _getAllProjects().where((p) => p['status'] == 'active').toList();
  }

  List<Map<String, dynamic>> _getPendingProjects() {
    return _getAllProjects().where((p) => p['status'] == 'pending').toList();
  }

  List<Map<String, dynamic>> _getCompletedProjects() {
    return _getAllProjects().where((p) => p['status'] == 'completed').toList();
  }

  void _showCreateProjectDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: AppTheme.cardColor,
          title: const Text(
            'Create New Project',
            style: TextStyle(color: AppTheme.textPrimary),
          ),
          content: const Text(
            'Project creation feature coming soon!',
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
                'Freelancer: ${project['freelancerName']}',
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
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Close'),
            ),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Project management coming soon')),
                );
              },
              child: const Text('Manage'),
            ),
          ],
        );
      },
    );
  }
}
