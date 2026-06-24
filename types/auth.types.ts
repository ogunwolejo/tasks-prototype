export type UserRole = "OWNER" | "EMPLOYEE" | "SUPPORTER";
export type UserStatus = "ACTIVE" | "INACTIVE";


export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImage?: string | null;
  phoneNumber?: string | null;
  dateOfBirth?: string | null;
  instagram?: string | null;
  telegram?: string | null;
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface RegisterDto {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  technicalRoleIds?: string[];
}

export interface UpdateUserByOwnerDto {
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  technicalRoleIds?: string[];
}

export interface LoginDto {
  email: string;
  password?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface VerifyForgotPasswordOtpDto {
  email: string;
  otpCode: string;
}

export interface ResetPasswordDto {
  email: string;
  resetToken: string;
  newPassword: string;
  reNewPassword: string;
}

export interface VerifyOtpResponse {
  message: string;
  resetToken: string;
}

export interface LogoutResponse {
  message: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface TechnicalRole {
  id: string;
  name: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string | null;
  dateOfBirth?: string | null;
  instagram?: string | null;
  telegram?: string | null;
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
}

export interface UpdateProfileImageDto {
  image: string;
}

export interface UpdateProfileImageResponse {
  message: string;
  user: User;
}