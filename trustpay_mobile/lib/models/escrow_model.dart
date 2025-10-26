class EscrowModel {
  final String id;
  final String clientAddress;
  final String freelancerAddress;
  final double amount;
  final String currency;
  final String status;
  final String? escrowAccountId;
  final double platformFee;
  final String title;
  final String description;
  final DateTime deadline;
  final WorkSubmissionModel? workSubmission;
  final DisputeModel? dispute;
  final DateTime createdAt;
  final DateTime updatedAt;

  EscrowModel({
    required this.id,
    required this.clientAddress,
    required this.freelancerAddress,
    required this.amount,
    required this.currency,
    required this.status,
    this.escrowAccountId,
    required this.platformFee,
    required this.title,
    required this.description,
    required this.deadline,
    this.workSubmission,
    this.dispute,
    required this.createdAt,
    required this.updatedAt,
  });

  factory EscrowModel.fromJson(Map<String, dynamic> json) {
    return EscrowModel(
      id: json['_id'] ?? json['id'] ?? '',
      clientAddress: json['clientAddress'] ?? '',
      freelancerAddress: json['freelancerAddress'] ?? '',
      amount: (json['amount'] ?? 0.0).toDouble(),
      currency: json['currency'] ?? 'USDC',
      status: json['status'] ?? 'pending',
      escrowAccountId: json['escrowAccountId'],
      platformFee: (json['platformFee'] ?? 0.0).toDouble(),
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      deadline: DateTime.parse(json['deadline'] ?? DateTime.now().toIso8601String()),
      workSubmission: json['workSubmission'] != null 
          ? WorkSubmissionModel.fromJson(json['workSubmission'])
          : null,
      dispute: json['dispute'] != null 
          ? DisputeModel.fromJson(json['dispute'])
          : null,
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'clientAddress': clientAddress,
      'freelancerAddress': freelancerAddress,
      'amount': amount,
      'currency': currency,
      'status': status,
      'escrowAccountId': escrowAccountId,
      'platformFee': platformFee,
      'title': title,
      'description': description,
      'deadline': deadline.toIso8601String(),
      'workSubmission': workSubmission?.toJson(),
      'dispute': dispute?.toJson(),
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  EscrowModel copyWith({
    String? id,
    String? clientAddress,
    String? freelancerAddress,
    double? amount,
    String? currency,
    String? status,
    String? escrowAccountId,
    double? platformFee,
    String? title,
    String? description,
    DateTime? deadline,
    WorkSubmissionModel? workSubmission,
    DisputeModel? dispute,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return EscrowModel(
      id: id ?? this.id,
      clientAddress: clientAddress ?? this.clientAddress,
      freelancerAddress: freelancerAddress ?? this.freelancerAddress,
      amount: amount ?? this.amount,
      currency: currency ?? this.currency,
      status: status ?? this.status,
      escrowAccountId: escrowAccountId ?? this.escrowAccountId,
      platformFee: platformFee ?? this.platformFee,
      title: title ?? this.title,
      description: description ?? this.description,
      deadline: deadline ?? this.deadline,
      workSubmission: workSubmission ?? this.workSubmission,
      dispute: dispute ?? this.dispute,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  bool get isExpired => DateTime.now().isAfter(deadline);
  bool get canBeCancelled => status == 'pending' || status == 'funded';
  bool get canBeApproved => status == 'work_submitted';
  bool get canBeDisputed => status == 'work_submitted' || status == 'funded';
  bool get isActive => status != 'completed' && status != 'cancelled';

  @override
  String toString() {
    return 'EscrowModel(id: $id, title: $title, status: $status, amount: $amount $currency)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is EscrowModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}

class WorkSubmissionModel {
  final String id;
  final String escrowId;
  final String freelancerAddress;
  final String ipfsHash;
  final String description;
  final DateTime submittedAt;

  WorkSubmissionModel({
    required this.id,
    required this.escrowId,
    required this.freelancerAddress,
    required this.ipfsHash,
    required this.description,
    required this.submittedAt,
  });

  factory WorkSubmissionModel.fromJson(Map<String, dynamic> json) {
    return WorkSubmissionModel(
      id: json['_id'] ?? json['id'] ?? '',
      escrowId: json['escrowId'] ?? '',
      freelancerAddress: json['freelancerAddress'] ?? '',
      ipfsHash: json['ipfsHash'] ?? '',
      description: json['description'] ?? '',
      submittedAt: DateTime.parse(json['submittedAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'escrowId': escrowId,
      'freelancerAddress': freelancerAddress,
      'ipfsHash': ipfsHash,
      'description': description,
      'submittedAt': submittedAt.toIso8601String(),
    };
  }
}

class DisputeModel {
  final String id;
  final String escrowId;
  final String initiatorAddress;
  final String status;
  final String reason;
  final String? evidenceIpfsHash;
  final String? resolution;
  final String? resolvedBy;
  final DateTime? resolvedAt;
  final DateTime createdAt;

  DisputeModel({
    required this.id,
    required this.escrowId,
    required this.initiatorAddress,
    required this.status,
    required this.reason,
    this.evidenceIpfsHash,
    this.resolution,
    this.resolvedBy,
    this.resolvedAt,
    required this.createdAt,
  });

  factory DisputeModel.fromJson(Map<String, dynamic> json) {
    return DisputeModel(
      id: json['_id'] ?? json['id'] ?? '',
      escrowId: json['escrowId'] ?? '',
      initiatorAddress: json['initiatorAddress'] ?? '',
      status: json['status'] ?? 'open',
      reason: json['reason'] ?? '',
      evidenceIpfsHash: json['evidenceIpfsHash'],
      resolution: json['resolution'],
      resolvedBy: json['resolvedBy'],
      resolvedAt: json['resolvedAt'] != null 
          ? DateTime.parse(json['resolvedAt'])
          : null,
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'escrowId': escrowId,
      'initiatorAddress': initiatorAddress,
      'status': status,
      'reason': reason,
      'evidenceIpfsHash': evidenceIpfsHash,
      'resolution': resolution,
      'resolvedBy': resolvedBy,
      'resolvedAt': resolvedAt?.toIso8601String(),
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
