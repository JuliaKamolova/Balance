import * as yup from 'yup';

export const makeTopUpSchema = (minAmount: number, maxCommentLength: number) => yup.object({
  amount: yup.number()
    .transform((value, originalValue) => {
      if (typeof originalValue === 'string') {
        const n = parseFloat(originalValue.replace(',', '.'));
        return Number.isNaN(n) ? NaN : n;
      } return value;
    })
    .typeError('Введите корректную сумму')
    .required('Сумма обязательна')
    .min(minAmount, `Минимальная сумма — ${minAmount.toLocaleString('ru-RU')} ₽`),
  comment: yup.string().max(maxCommentLength, `Комментарий не должен превышать ${maxCommentLength} символов`).optional(),
});

export type TopUpFormValues = yup.InferType<ReturnType<typeof makeTopUpSchema>>;
