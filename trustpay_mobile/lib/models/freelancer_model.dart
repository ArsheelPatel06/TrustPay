class FreelancerModel {
  final String id;
  final String username;
  final String name;
  final String email;
  final String phone;
  final String stellarAddress;
  final double totalEarnings;
  final int projectsCompleted;
  final int projectsPending;
  final int projectsRejected;
  final double reputation;
  final List<String> skills;
  final String? bio;
  final DateTime createdAt;
  final DateTime updatedAt;

  FreelancerModel({
    required this.id,
    required this.username,
    required this.name,
    required this.email,
    required this.phone,
    required this.stellarAddress,
    this.totalEarnings = 0.0,
    this.projectsCompleted = 0,
    this.projectsPending = 0,
    this.projectsRejected = 0,
    this.reputation = 0.0,
    this.skills = const [],
    this.bio,
    required this.createdAt,
    required this.updatedAt,
  });

  factory FreelancerModel.fromJson(Map<String, dynamic> json) {
    return FreelancerModel(
      id: json['id'] ?? '',
      username: json['username'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'] ?? '',
      stellarAddress: json['stellarAddress'] ?? '',
      totalEarnings: (json['totalEarnings'] ?? 0.0).toDouble(),
      projectsCompleted: json['projectsCompleted'] ?? 0,
      projectsPending: json['projectsPending'] ?? 0,
      projectsRejected: json['projectsRejected'] ?? 0,
      reputation: (json['reputation'] ?? 0.0).toDouble(),
      skills: List<String>.from(json['skills'] ?? []),
      bio: json['bio'],
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'username': username,
      'name': name,
      'email': email,
      'phone': phone,
      'stellarAddress': stellarAddress,
      'totalEarnings': totalEarnings,
      'projectsCompleted': projectsCompleted,
      'projectsPending': projectsPending,
      'projectsRejected': projectsRejected,
      'reputation': reputation,
      'skills': skills,
      'bio': bio,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  FreelancerModel copyWith({
    String? id,
    String? username,
    String? name,
    String? email,
    String? phone,
    String? stellarAddress,
    double? totalEarnings,
    int? projectsCompleted,
    int? projectsPending,
    int? projectsRejected,
    double? reputation,
    List<String>? skills,
    String? bio,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return FreelancerModel(
      id: id ?? this.id,
      username: username ?? this.username,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      stellarAddress: stellarAddress ?? this.stellarAddress,
      totalEarnings: totalEarnings ?? this.totalEarnings,
      projectsCompleted: projectsCompleted ?? this.projectsCompleted,
      projectsPending: projectsPending ?? this.projectsPending,
      projectsRejected: projectsRejected ?? this.projectsRejected,
      reputation: reputation ?? this.reputation,
      skills: skills ?? this.skills,
      bio: bio ?? this.bio,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  String toString() {
    return 'FreelancerModel(id: $id, username: $username, name: $name, email: $email)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is FreelancerModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
