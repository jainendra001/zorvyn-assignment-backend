// Domain errors — ZERO external dependencies

export class DomainError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = 'DOMAIN_ERROR') {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends DomainError {
  public readonly resourceType: string;
  public readonly identifier: string;

  constructor(resourceType: string, identifier: string) {
    super(`${resourceType} with identifier '${identifier}' was not found.`, 'NOT_FOUND');
    this.resourceType = resourceType;
    this.identifier = identifier;
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, 'CONFLICT');
  }
}

export class ValidationError extends DomainError {
  public readonly fieldErrors: Array<{ field: string; message: string }>;

  constructor(message: string, fieldErrors: Array<{ field: string; message: string }> = []) {
    super(message, 'VALIDATION_ERROR');
    this.fieldErrors = fieldErrors;
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string = 'Authentication required.') {
    super(message, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string = 'You do not have permission to perform this action.') {
    super(message, 'FORBIDDEN');
  }
}

export class BusinessRuleError extends DomainError {
  constructor(message: string) {
    super(message, 'BUSINESS_RULE_VIOLATION');
  }
}

export class InactiveUserError extends DomainError {
  constructor() {
    super('User account is inactive.', 'INACTIVE_USER');
  }
}
