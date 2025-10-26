class ClientModel {
  final String id;
  final String username;
  final String name;
  final String email;
  final String phone;
  final String stellarAddress;
  final double totalSpent;
  final int projectsCreated;
  final int projectsCompleted;
  final double reputation;
  final DateTime createdAt;
  final DateTime updatedAt;

  ClientModel({
    required this.id,
    required this.username,
    required this.name,
    required this.email,
    required this.phone,
    required this.stellarAddress,
    this.totalSpent = 0.0,
    this.projectsCreated = 0,
    this.projectsCompleted = 0,
    this.reputation = 0.0,
    required this.createdAt,
    required this.updatedAt,
  });

  factory ClientModel.fromJson(Map<String, dynamic> json) {
    return ClientModel(
      id: json['id'] ?? '',
      username: json['username'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'] ?? '',
      stellarAddress: json['stellarAddress'] ?? '',
      totalSpent: (json['totalSpent'] ?? 0.0).toDouble(),
      projectsCreated: json['projectsCreated'] ?? 0,
      projectsCompleted: json['projectsCompleted'] ?? 0,
      reputation: (json['reputation'] ?? 0.0).toDouble(),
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
      'totalSpent': totalSpent,
      'projectsCreated': projectsCreated,
      'projectsCompleted': projectsCompleted,
      'reputation': reputation,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  ClientModel copyWith({
    String? id,
    String? username,
    String? name,
    String? email,
    String? phone,
    String? stellarAddress,
    double? totalSpent,
    int? projectsCreated,
    int? projectsCompleted,
    double? reputation,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return ClientModel(
      id: id ?? this.id,
      username: username ?? this.username,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      stellarAddress: stellarAddress ?? this.stellarAddress,
      totalSpent: totalSpent ?? this.totalSpent,
      projectsCreated: projectsCreated ?? this.projectsCreated,
      projectsCompleted: projectsCompleted ?? this.projectsCompleted,
      reputation: reputation ?? this.reputation,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  String toString() {
    return 'ClientModel(id: $id, username: $username, name: $name, email: $email)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ClientModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
