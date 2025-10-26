class ProjectModel {
  final String id;
  final String title;
  final String description;
  final String clientId;
  final String? freelancerId;
  final double budget;
  final String currency;
  final String status;
  final String category;
  final List<String> skills;
  final DateTime deadline;
  final DateTime createdAt;
  final DateTime updatedAt;
  final Map<String, dynamic>? requirements;
  final List<String> attachments;

  ProjectModel({
    required this.id,
    required this.title,
    required this.description,
    required this.clientId,
    this.freelancerId,
    required this.budget,
    required this.currency,
    required this.status,
    required this.category,
    required this.skills,
    required this.deadline,
    required this.createdAt,
    required this.updatedAt,
    this.requirements,
    required this.attachments,
  });

  factory ProjectModel.fromJson(Map<String, dynamic> json) {
    return ProjectModel(
      id: json['_id'] ?? json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      clientId: json['clientId'] ?? '',
      freelancerId: json['freelancerId'],
      budget: (json['budget'] ?? 0.0).toDouble(),
      currency: json['currency'] ?? 'XLM',
      status: json['status'] ?? 'open',
      category: json['category'] ?? '',
      skills: List<String>.from(json['skills'] ?? []),
      deadline: DateTime.parse(json['deadline'] ?? DateTime.now().add(Duration(days: 30)).toIso8601String()),
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
      requirements: json['requirements'],
      attachments: List<String>.from(json['attachments'] ?? []),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'clientId': clientId,
      'freelancerId': freelancerId,
      'budget': budget,
      'currency': currency,
      'status': status,
      'category': category,
      'skills': skills,
      'deadline': deadline.toIso8601String(),
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'requirements': requirements,
      'attachments': attachments,
    };
  }

  ProjectModel copyWith({
    String? id,
    String? title,
    String? description,
    String? clientId,
    String? freelancerId,
    double? budget,
    String? currency,
    String? status,
    String? category,
    List<String>? skills,
    DateTime? deadline,
    DateTime? createdAt,
    DateTime? updatedAt,
    Map<String, dynamic>? requirements,
    List<String>? attachments,
  }) {
    return ProjectModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      clientId: clientId ?? this.clientId,
      freelancerId: freelancerId ?? this.freelancerId,
      budget: budget ?? this.budget,
      currency: currency ?? this.currency,
      status: status ?? this.status,
      category: category ?? this.category,
      skills: skills ?? this.skills,
      deadline: deadline ?? this.deadline,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      requirements: requirements ?? this.requirements,
      attachments: attachments ?? this.attachments,
    );
  }

  @override
  String toString() {
    return 'ProjectModel(id: $id, title: $title, budget: $budget $currency, status: $status)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ProjectModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}