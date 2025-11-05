import { setLocale } from 'yup';

setLocale({
  mixed: { required: 'Обязательное поле', default: 'Неверное значение', notType: 'Неверный тип значения' },
  string: { min: ({ min }) => `Минимум ${min} символов`, max: ({ max }) => `Максимум ${max} символов` },
  number: { min: ({ min }) => `Значение должно быть не меньше ${min}`, max: ({ max }) => `Значение должно быть не больше ${max}`, integer: 'Должно быть целым числом', positive: 'Должно быть положительным' },
});
