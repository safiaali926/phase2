'use client';

import React, { useState } from 'react';
import authService from '../../services/auth-service';

interface FormData {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}

const SignupForm: React.FC<{ onSignupSuccess?: () => void }> = ({ onSignupSuccess }) => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    name: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (formData.password.length < 6) newErrors.password = 'Min 6 characters';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setServerError('');

    try {
      await authService.register({
        email: formData.email,
        password: formData.password,
        name: formData.name
      });

      onSignupSuccess?.();
    } catch (error: any) {
      setServerError(error.message || 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {serverError && <p className="text-red-500">{serverError}</p>}
      <input name="name" onChange={handleChange} placeholder="Name" />
      <input name="email" onChange={handleChange} placeholder="Email" />
      <input name="password" type="password" onChange={handleChange} placeholder="Password" />
      <input name="confirmPassword" type="password" onChange={handleChange} placeholder="Confirm" />
      <button disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Sign Up'}
      </button>
    </form>
  );
};

export default SignupForm;
