class UserModel {
  final String id;
  final String stellarAddress;
  final String? email;
  final String? name;
  final double reputation;
  final int escrowsCreated;
  final int escrowsCompleted;
  final bool isFreelancer;
  final bool isAdmin;
  final DateTime createdAt;
  final DateTime updatedAt;

  UserModel({
    required this.id,
    required this.stellarAddress,
    this.email,
    this.name,
    required this.reputation,
    required this.escrowsCreated,
    required this.escrowsCompleted,
    required this.isFreelancer,
    required this.isAdmin,
    required this.createdAt,
    required this.updatedAt,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['_id'] ?? json['id'] ?? '',
      stellarAddress: json['stellarAddress'] ?? '',
      email: json['email'],
      name: json['name'],
      reputation: (json['reputation'] ?? 0.0).toDouble(),
      escrowsCreated: json['escrowsCreated'] ?? 0,
      escrowsCompleted: json['escrowsCompleted'] ?? 0,
      isFreelancer: json['isFreelancer'] ?? false,
      isAdmin: json['isAdmin'] ?? false,
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'stellarAddress': stellarAddress,
      'email': email,
      'name': name,
      'reputation': reputation,
      'escrowsCreated': escrowsCreated,
      'escrowsCompleted': escrowsCompleted,
      'isFreelancer': isFreelancer,
      'isAdmin': isAdmin,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  UserModel copyWith({
    String? id,
    String? stellarAddress,
    String? email,
    String? name,
    double? reputation,
    int? escrowsCreated,
    int? escrowsCompleted,
    bool? isFreelancer,
    bool? isAdmin,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return UserModel(
      id: id ?? this.id,
      stellarAddress: stellarAddress ?? this.stellarAddress,
      email: email ?? this.email,
      name: name ?? this.name,
      reputation: reputation ?? this.reputation,
      escrowsCreated: escrowsCreated ?? this.escrowsCreated,
      escrowsCompleted: escrowsCompleted ?? this.escrowsCompleted,
      isFreelancer: isFreelancer ?? this.isFreelancer,
      isAdmin: isAdmin ?? this.isAdmin,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  String toString() {
    return 'UserModel(id: $id, stellarAddress: $stellarAddress, email: $email, name: $name, reputation: $reputation)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is UserModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
