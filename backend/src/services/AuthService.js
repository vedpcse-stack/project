const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const UserRepository = require('../repositories/UserRepository');
const VendorRepository = require('../repositories/VendorRepository');
const EmailService = require('../utils/EmailService');
const LogService = require('./LogService');

class AuthService {
  generateTokens(user) {
    const payload = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendorProfile: user.vendorProfile
    };

    const accessToken = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'vendorbridge_access_token_secret_key_2026_safe',
      { expiresIn: '2h' }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET || 'vendorbridge_refresh_token_secret_key_2026_safe',
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  async signup(userData) {
    const { name, email, password, role, vendorDetails } = userData;

    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('Email is already registered');
    }

    let vendorProfileId = null;

    // If role is Vendor, we must create a Vendor profile
    if (role === 'Vendor') {
      if (!vendorDetails) {
        throw new Error('Vendor registration details are required for Vendor role');
      }

      // Check if Vendor exists with GST or email
      const existingVendorGst = await VendorRepository.findByGstNumber(vendorDetails.gstNumber);
      if (existingVendorGst) {
        throw new Error('GST number is already registered');
      }

      const existingVendorEmail = await VendorRepository.findByEmail(vendorDetails.email || email);
      if (existingVendorEmail) {
        throw new Error('Vendor email is already registered');
      }

      // Create vendor profile (starts in Pending status)
      const newVendor = await VendorRepository.create({
        name: vendorDetails.name || name,
        gstNumber: vendorDetails.gstNumber,
        email: vendorDetails.email || email,
        phone: vendorDetails.phone,
        address: vendorDetails.address,
        category: vendorDetails.category,
        status: 'Pending'
      });

      vendorProfileId = newVendor._id;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await UserRepository.create({
      name,
      email,
      passwordHash,
      role,
      vendorProfile: vendorProfileId,
      profilePic: '' // Defaults to initial-based avatar on frontend
    });

    await LogService.log(newUser._id, 'USER_SIGNUP', `Created user account for ${email} with role ${role}`);

    const tokens = this.generateTokens(newUser);
    return { user: this.sanitizeUser(newUser), ...tokens };
  }

  async login(email, password) {
    const user = await UserRepository.findOne({ email });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('User account is deactivated');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    await LogService.log(user._id, 'USER_LOGIN', `User ${email} logged in successfully`);

    const tokens = this.generateTokens(user);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refreshToken(token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET || 'vendorbridge_refresh_token_secret_key_2026_safe'
      );
      
      const user = await UserRepository.findById(decoded.id);
      if (!user || !user.isActive) {
        throw new Error('User no longer exists or is deactivated');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async forgotPassword(email) {
    const user = await UserRepository.findOne({ email });
    if (!user) {
      // Return success even if email not found for security reasons
      return { message: 'Password reset link will be sent if the email exists' };
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordExpires = Date.now() + 3600000; // 1 hour

    await UserRepository.update(user._id, {
      resetPasswordToken: resetToken,
      resetPasswordExpires
    });

    await EmailService.sendPasswordResetEmail(user.email, user.name, resetToken);
    await LogService.log(user._id, 'FORGOT_PASSWORD_REQUEST', `Reset password link generated and emailed`);

    return { message: 'Password reset link has been sent to your email' };
  }

  async resetPassword(token, newPassword) {
    const user = await UserRepository.findByResetToken(token);
    if (!user) {
      throw new Error('Password reset token is invalid or has expired');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await UserRepository.update(user._id, {
      passwordHash,
      resetPasswordToken: null,
      resetPasswordExpires: null
    });

    await LogService.log(user._id, 'PASSWORD_RESET_SUCCESS', `Password reset completed successfully`);
    return { message: 'Password has been reset successfully' };
  }

  sanitizeUser(user) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendorProfile: user.vendorProfile,
      profilePic: user.profilePic
    };
  }
}

module.exports = new AuthService();
