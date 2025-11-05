import * as yup from 'yup';

export const loginSchema = yup.object({
  login: yup.string().trim().required('Логин обязателен'),
  password: yup.string().required('Пароль обязателен'),
});

export type LoginFormValues = yup.InferType<typeof loginSchema>;
