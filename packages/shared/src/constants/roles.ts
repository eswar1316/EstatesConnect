export const USER_ROLES = ["buyer", "seller", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

/**
 * Only non-privileged roles are permitted during public onboarding/registration.
 * Admin accounts must be provisioned directly via privileged backend administration.
 */
export const PUBLIC_REGISTRATION_ROLES = ["buyer", "seller"] as const;

export type PublicRegistrationRole = (typeof PUBLIC_REGISTRATION_ROLES)[number];
