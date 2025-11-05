import React, { useEffect, useId, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { makeTopUpSchema, TopUpFormValues } from '../model';
import type { TopUpPayload } from './TopUpForm.types';

export type { TopUpPayload } from './TopUpForm.types';

type Props = {
  id?: string; minAmount: number; maxCommentLength: number; loading: boolean;
  onSubmit: (payload: TopUpPayload) => void; onCancel: () => void; onInvalid?: (message: string) => void; autoFocusAmount?: boolean;
};

const TopUpForm: React.FC<Props> = ({ id, minAmount, maxCommentLength, loading, onSubmit, onCancel, onInvalid, autoFocusAmount = true }) => {
  const uid = useId();
  const amountHelpId = `topup-amount-help-${uid}`;
  const amountErrorId = `topup-amount-error-${uid}`;
  const commentHelpId = `topup-comment-help-${uid}`;
  const commentErrorId = `topup-comment-error-${uid}`;

  const schema = useMemo(() => makeTopUpSchema(minAmount, maxCommentLength), [minAmount, maxCommentLength]);
  const { register, handleSubmit, formState: { errors, isSubmitting, isValid }, setFocus, watch } = useForm<TopUpFormValues>({
    resolver: yupResolver(schema), mode: 'onChange', reValidateMode: 'onChange',
    defaultValues: { amount: undefined as unknown as number, comment: '' },
  });
  useEffect(() => { if (autoFocusAmount) setFocus('amount'); }, [setFocus, autoFocusAmount]);

  const onValid = (v: TopUpFormValues) => onSubmit({ amount: v.amount, comment: v.comment?.trim() || undefined });

  const describedByAmount = [amountHelpId, errors.amount ? amountErrorId : null].filter(Boolean).join(' ') || undefined;
  const describedByComment = [commentHelpId, errors.comment ? commentErrorId : null].filter(Boolean).join(' ') || undefined;

  const comment = watch('comment') ?? '';
  const busy = isSubmitting || loading;

  return (
    <form id={id} onSubmit={handleSubmit(onValid, (e) => { const first = Object.values(e)[0]; onInvalid?.(first?.message || 'Проверьте корректность данных'); })}
      className="grid gap-2.5" aria-busy={busy} aria-describedby={amountHelpId}>
      <label className="grid gap-1.5">
        <span className="text-xs text-gray-700">Сумма <span className="sr-only">(минимум {minAmount} ₽)</span></span>
        <input {...register('amount')} inputMode="decimal" placeholder={`${minAmount}.00`} required
          aria-required="true" aria-invalid={!!errors.amount || undefined} aria-errormessage={errors.amount ? amountErrorId : undefined} aria-describedby={describedByAmount}
          disabled={busy} className={`px-2.5 py-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${errors.amount ? 'border border-red-500 focus-visible:ring-red-600' : 'border border-gray-300 focus-visible:ring-blue-600'} ${busy ? 'opacity-60' : ''}`}
        />
        <div id={amountHelpId} className="text-xs mt-1 text-gray-600">Минимальная сумма — {minAmount.toLocaleString('ru-RU')} ₽</div>
        {errors.amount && <div id={amountErrorId} role="alert" className="text-xs mt-1 text-red-600">{errors.amount.message}</div>}
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs text-gray-700">Комментарий</span>
        <input {...register('comment')} placeholder="Необязательно" disabled={busy} maxLength={maxCommentLength}
          aria-describedby={describedByComment} aria-invalid={!!errors.comment || undefined} aria-errormessage={errors.comment ? commentErrorId : undefined}
          className={`px-2.5 py-2 rounded-md outline-none border focus-visible:ring-2 focus-visible:ring-offset-2 ${errors.comment ? 'border-red-500 focus-visible:ring-red-600' : 'border-gray-300 focus-visible:ring-blue-600'} ${busy ? 'opacity-60' : ''}`}
        />
        <div id={commentHelpId} className={`text-xs mt-1 ${errors.comment ? 'text-red-600' : 'text-gray-600'}`}>{(comment as string).length}/{maxCommentLength}</div>
        {errors.comment && <div id={commentErrorId} role="alert" className="text-xs mt-1 text-red-600">{errors.comment.message}</div>}
      </label>

      <div className="flex gap-2">
        <button type="submit" disabled={busy || !isValid} className={`px-3 py-2 text-white rounded-md text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-600 ${busy || !isValid ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-700 hover:bg-green-800 cursor-pointer'}`}>{busy ? 'Обработка…' : 'К оплате'}</button>
        <button type="button" onClick={onCancel} disabled={busy} className={`px-3 py-2 bg-gray-100 text-gray-900 border border-gray-200 rounded-md text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 ${busy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-gray-200'}`}>Отмена</button>
      </div>
    </form>
  );
};

export default TopUpForm;
