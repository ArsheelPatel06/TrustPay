import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { isValidStellarAddress } from './auth';

/**
 * Generic validation middleware factory
 */
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.details[0].message,
          details: error.details
        }
      });
      return;
    }
    
    next();
  };
};

/**
 * Custom Joi validator for Stellar addresses
 */
const stellarAddress = Joi.string().custom((value, helpers) => {
  if (!isValidStellarAddress(value)) {
    return helpers.error('any.invalid');
  }
  return value;
}, 'Stellar Address Validation').messages({
  'any.invalid': 'Invalid Stellar address format'
});

/**
 * Validation schemas
 */
export const schemas = {
  // Auth schemas
  walletAuth: Joi.object({
    stellarAddress: stellarAddress.required(),
    signature: Joi.string().required(),
    message: Joi.string().required()
  }),

  // Escrow schemas
  createEscrow: Joi.object({
    freelancerAddress: stellarAddress.required(),
    amount: Joi.string()
      .pattern(/^\d+(\.\d{1,7})?$/)
      .required()
      .messages({
        'string.pattern.base': 'Amount must be a valid decimal number with up to 7 decimal places'
      }),
    currency: Joi.string()
      .valid('USDC', 'XLM', 'EURC', 'AUDD', 'GYEN', 'ZUSD')
      .default('USDC'),
    title: Joi.string()
      .min(5)
      .max(200)
      .required()
      .trim(),
    description: Joi.string()
      .min(10)
      .max(2000)
      .required()
      .trim(),
    deadline: Joi.date()
      .iso()
      .min('now')
      .required()
      .messages({
        'date.min': 'Deadline must be in the future'
      })
  }),

  submitWork: Joi.object({
    escrowId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({
        'string.pattern.base': 'Invalid escrow ID format'
      }),
    description: Joi.string()
      .min(10)
      .max(1000)
      .required()
      .trim()
  }),

  approveWork: Joi.object({
    escrowId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
    rating: Joi.number()
      .min(1)
      .max(5)
      .optional(),
    feedback: Joi.string()
      .max(1000)
      .optional()
      .trim()
  }),

  initiateDispute: Joi.object({
    escrowId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
    reason: Joi.string()
      .min(10)
      .max(1000)
      .required()
      .trim(),
    evidence: Joi.array()
      .items(Joi.string().uri())
      .optional()
  }),

  resolveDispute: Joi.object({
    disputeId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
    resolution: Joi.string()
      .valid('favor_client', 'favor_freelancer', 'partial_refund')
      .required(),
    notes: Joi.string()
      .max(1000)
      .optional()
      .trim()
  }),

  // Query parameter schemas
  getUserEscrows: Joi.object({
    status: Joi.string()
      .valid('created', 'funded', 'work_submitted', 'approved', 'disputed', 'resolved', 'cancelled', 'expired')
      .optional(),
    limit: Joi.number()
      .min(1)
      .max(100)
      .default(20),
    offset: Joi.number()
      .min(0)
      .default(0)
  }),

  // File upload validation
  fileUpload: Joi.object({
    mimetype: Joi.string()
      .valid(
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/zip',
        'application/x-zip-compressed'
      )
      .required()
      .messages({
        'any.only': 'File type not allowed. Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, GIF, ZIP'
      }),
    size: Joi.number()
      .max(50 * 1024 * 1024) // 50MB limit
      .required()
      .messages({
        'number.max': 'File size must be less than 50MB'
      })
  })
};

/**
 * Validate query parameters
 */
export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query);
    
    if (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'QUERY_VALIDATION_ERROR',
          message: error.details[0].message,
          details: error.details
        }
      });
      return;
    }
    
    // Replace req.query with validated and transformed values
    req.query = value;
    next();
  };
};

/**
 * Validate file upload
 */
export const validateFileUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.file) {
    res.status(400).json({
      success: false,
      error: {
        code: 'FILE_REQUIRED',
        message: 'File upload is required'
      }
    });
    return;
  }

  const { error } = schemas.fileUpload.validate({
    mimetype: req.file.mimetype,
    size: req.file.size
  });

  if (error) {
    res.status(400).json({
      success: false,
      error: {
        code: 'FILE_VALIDATION_ERROR',
        message: error.details[0].message,
        details: error.details
      }
    });
    return;
  }

  next();
};

/**
 * Validate Stellar address parameter
 */
export const validateStellarAddressParam = (paramName: string = 'address') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const address = req.params[paramName];
    
    if (!address) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_ADDRESS',
          message: `${paramName} parameter is required`
        }
      });
      return;
    }

    if (!isValidStellarAddress(address)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STELLAR_ADDRESS',
          message: 'Invalid Stellar address format'
        }
      });
      return;
    }

    next();
  };
};

/**
 * Validate MongoDB ObjectId parameter
 */
export const validateObjectIdParam = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const id = req.params[paramName];
    
    if (!id) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_ID',
          message: `${paramName} parameter is required`
        }
      });
      return;
    }

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID_FORMAT',
          message: 'Invalid ID format'
        }
      });
      return;
    }

    next();
  };
};
