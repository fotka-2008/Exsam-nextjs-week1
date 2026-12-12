import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов')
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Введите имя (минимум 2 символа)'),
  email: z.string().trim().email('Введите корректный email'),
  phone: z.string().trim().min(7, 'Введите номер телефона'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  confirmPassword: z.string().min(6, 'Подтвердите пароль')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword']
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z.string().trim().min(5, 'Укажите корректный телефон'),
  newPassword: z.string().optional().refine(
    (val) => (!val ? true : val.length >= 6),
    'Новый пароль должен быть минимум 6 символов'
  )
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
