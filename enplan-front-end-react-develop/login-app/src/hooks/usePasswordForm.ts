import { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

export default function usePasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();

  const emailFromUrl = useMemo(() => {
    try {
      const params = new URLSearchParams(location.search);
      return params.get('email') ?? '';
    } catch (e) {
      return '';
    }
  }, [location.search]);

  const confirmError = confirmPassword.length > 0 && password !== confirmPassword;

  const passwordValid = (() => {
    const rules = [
      (p: string) => p.length >= 8,
      (p: string) => /[A-Z]/.test(p),
      (p: string) => /\d/.test(p),
      (p: string) => /[^A-Za-z0-9]/.test(p),
    ];
    return rules.every((t) => t(password));
  })();

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    submitting,
    setSubmitting,
    emailFromUrl,
    confirmError,
    passwordValid,
  };
}
