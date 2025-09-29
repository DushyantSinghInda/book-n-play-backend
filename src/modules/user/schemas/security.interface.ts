export interface UserSession {
    userId: string;
    userType: 'player' | 'manager';
    sessionId: string;
    deviceInfo?: string;
    ipAddress?: string;
    createdAt: Date;
    expiresAt: Date;
}

export interface OTPConfig {
    length: number;
    expiryMinutes: number;
    maxAttempts: number;
    cooldownMinutes: number;
}

export interface SecuritySettings {
    maxLoginAttempts: number;
    lockoutDurationMinutes: number;
    passwordMinLength: number;
    requireStrongPassword: boolean;
    enableTwoFactor: boolean;
}

export const DEFAULT_OTP_CONFIG: OTPConfig = {
    length: 6,
    expiryMinutes: 10,
    maxAttempts: 3,
    cooldownMinutes: 5,
};

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    passwordMinLength: 8,
    requireStrongPassword: true,
    enableTwoFactor: false,
};

export class SecurityHelpers {
    static generateUniqueKey(): string {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    static isAccountLocked(failedAttempts: number, lockedUntil?: Date): boolean {
        if (!lockedUntil) return false;
        return failedAttempts >= DEFAULT_SECURITY_SETTINGS.maxLoginAttempts && new Date() < lockedUntil;
    }

    static calculateLockoutTime(failedAttempts: number): Date | undefined {
        if (failedAttempts >= DEFAULT_SECURITY_SETTINGS.maxLoginAttempts) {
            return new Date(Date.now() + DEFAULT_SECURITY_SETTINGS.lockoutDurationMinutes * 60 * 1000);
        }
        return undefined;
    }

    static validateStrongPassword(password: string): boolean {
        // At least 8 characters, contains uppercase, lowercase, number, and special character
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return strongPasswordRegex.test(password);
    }

    static sanitizePhoneNumber(phone: string): string {
        // Remove all non-numeric characters except +
        const cleaned = phone.replace(/[^\d+]/g, '');

        // Convert to standard Indian format
        if (cleaned.startsWith('+91')) {
            return cleaned;
        } else if (cleaned.startsWith('91') && cleaned.length === 12) {
            return '+' + cleaned;
        } else if (cleaned.length === 10) {
            return '+91' + cleaned;
        }

        return cleaned;
    }

    static maskSensitiveData(data: any): any {
        const masked = { ...data };

        // Mask sensitive fields
        if (masked.password) masked.password = '***';
        if (masked.otp) masked.otp = '***';
        if (masked.panNumber) masked.panNumber = masked.panNumber.slice(0, 4) + '***' + masked.panNumber.slice(-1);
        if (masked.bankAccountDetails?.accountNumber) {
            masked.bankAccountDetails.accountNumber =
                masked.bankAccountDetails.accountNumber.slice(0, 4) + '***' +
                masked.bankAccountDetails.accountNumber.slice(-4);
        }

        return masked;
    }
}