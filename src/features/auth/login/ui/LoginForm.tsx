import React, { useEffect, useRef, useState, useId } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { login, tokenStorage } from '@entities/auth';
import { EyeIcon, EyeOffIcon } from '@shared/ui';
import { loginSchema, LoginFormValues } from '../model';

interface LoginFormProps { onLoginSuccess: () => void; }

const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formErrorGeneral, setFormErrorGeneral] = useState<string | null>(null);

  const uid = useId();
  const loginErrorId = `login-error-${uid}`;
  const passwordErrorId = `password-error-${uid}`;
  const generalErrorId = `form-error-${uid}`;

  const loginControllerRef = useRef<AbortController | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, setFocus } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: { login: '', password: '' },
  });

  useEffect(() => { setFocus('login'); }, [setFocus]);
  useEffect(() => () => { loginControllerRef.current?.abort(); }, []);

  const onValid = async (values: LoginFormValues) => {
    setFormErrorGeneral(null);
    loginControllerRef.current?.abort();
    loginControllerRef.current = new AbortController();
    try {
      const response = await login({ login: values.login, password: values.password }, loginControllerRef.current.signal);
      tokenStorage.setTokens(response.accessToken, response.refreshToken);
      onLoginSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') return;
      let errorMessage = 'Ошибка авторизации. Проверьте логин и пароль.';
      if (axios.isAxiosError(err)) {
        const apiMsg = (err.response?.data as { message?: string } | undefined)?.message;
        errorMessage = apiMsg ?? err.message ?? errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
      }
      setFormErrorGeneral(errorMessage);
      setFocus('login');
    }
  };

  const describedByLogin = [errors.login ? loginErrorId : null, formErrorGeneral ? generalErrorId : null].filter(Boolean).join(' ') || undefined;
  const describedByPassword = [errors.password ? passwordErrorId : null, formErrorGeneral ? generalErrorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <section aria-label="Вход" className="w-full max-w-sm mx-auto">
      <form onSubmit={handleSubmit(onValid)} aria-busy={isSubmitting} className="flex flex-col gap-3 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h2 className="m-0 text-lg font-semibold text-center">Вход</h2>

        {formErrorGeneral && (
          <div id={generalErrorId} role="alert" aria-live="assertive" className="p-2 bg-red-100 text-red-800 rounded-md text-sm">
            {formErrorGeneral}
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-gray-700">Логин</span>
          <input
            {...register('login')}
            required
            autoComplete="username"
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={!!errors.login || undefined}
            aria-errormessage={errors.login ? loginErrorId : undefined}
            aria-describedby={describedByLogin}
            className={`w-full px-2.5 py-2 border rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              errors.login ? 'border-red-500 focus-visible:ring-red-600' : 'border-gray-300 focus-visible:ring-blue-600'
            } ${isSubmitting ? 'opacity-60' : ''}`}
          />
          {errors.login && (
            <div id={loginErrorId} role="alert" className="text-xs mt-1 text-red-600">{errors.login.message}</div>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-gray-700">Пароль</span>
          <div className="relative">
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              disabled={isSubmitting}
              aria-required="true"
              aria-invalid={!!errors.password || undefined}
              aria-errormessage={errors.password ? passwordErrorId : undefined}
              aria-describedby={describedByPassword}
              className={`w-full px-2.5 py-2 pr-12 border rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                errors.password ? 'border-red-500 focus-visible:ring-red-600' : 'border-gray-300 focus-visible:ring-blue-600'
              } ${isSubmitting ? 'opacity-60' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={showPassword}
              disabled={isSubmitting}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-md flex items-center justify-center
                         text-gray-600 hover:text-gray-800 bg-transparent border-0 hover:bg-transparent
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
              title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            >
              {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <div id={passwordErrorId} role="alert" className="text-xs mt-1 text-red-600">{errors.password.message}</div>
          )}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2.5 px-4 text-white rounded-md font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700 ${
            isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-800 cursor-pointer'
          }`}
        >
          {isSubmitting ? 'Выполняется вход…' : 'Войти'}
        </button>
      </form>
    </section>
  );
};
export default LoginForm;
