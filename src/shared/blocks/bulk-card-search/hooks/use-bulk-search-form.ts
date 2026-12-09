import { useForm, useFieldArray } from 'react-hook-form';
import { useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CARD_CONDITIONS } from '@/lib/types/card.types';
import { DEFAULT_CARD_LANGUAGE } from '@/lib/types/language.types';
import {
  bulkSearchFormSchemaPurchases,
  bulkSearchFormSchemaInventory,
  BulkSearchFormDataPurchases,
  BulkSearchFormDataInventory,
  BulkCardFormDataPurchases,
  BulkCardFormDataInventory,
} from '../schemas';
import { BulkSearchVariant, BulkCardResult } from '../types';
import {
  calculateOfferPrice,
  calculatePublicPrice,
} from '@/lib/utils/price.utils';

type BulkSearchFormData =
  | BulkSearchFormDataPurchases
  | BulkSearchFormDataInventory;
type BulkCardFormData = BulkCardFormDataPurchases | BulkCardFormDataInventory;

interface UseBulkSearchFormReturn {
  form: ReturnType<typeof useForm<BulkSearchFormData>>;
  fields: BulkCardFormData[];
  addCard: (result: BulkCardResult) => void;
  removeCard: (index: number) => void;
  updateSelectedCard: (index: number, cardGuid: string) => void;
  initializeCards: (results: BulkCardResult[]) => void;
  resetForm: () => void;
}

export function useBulkSearchForm(
  variant: BulkSearchVariant
): UseBulkSearchFormReturn {
  const schema =
    variant === 'purchases'
      ? bulkSearchFormSchemaPurchases
      : bulkSearchFormSchemaInventory;

  const form = useForm<BulkSearchFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      searchText: '',
      cards: [],
    },
    mode: 'onChange',
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'cards',
  });

  const addCard = useCallback(
    (result: BulkCardResult) => {
      const selectedCard = result.bestMatch;
      if (!selectedCard) return;

      const quantity = result.parsedQuantity ?? 1;

      if (variant === 'purchases') {
        const referencePrice =
          selectedCard.referencePrice || selectedCard.sellPrice || 0;
        const offerPrice =
          referencePrice > 0 ? calculateOfferPrice(referencePrice) : 0;

        append({
          selectedCardGuid: selectedCard.guid,
          condition: CARD_CONDITIONS.NEAR_MINT,
          language:
            selectedCard.matchedLanguage ||
            selectedCard.language ||
            DEFAULT_CARD_LANGUAGE,
          quantity,
          offerPrice,
        } as BulkCardFormDataPurchases);
      } else {
        const referencePrice = selectedCard.sellPrice || 0;
        const defaultPublicPrice =
          referencePrice > 0 ? calculatePublicPrice(referencePrice) : 0;

        append({
          selectedCardGuid: selectedCard.guid,
          condition: CARD_CONDITIONS.NEAR_MINT,
          language:
            selectedCard.matchedLanguage ||
            selectedCard.language ||
            DEFAULT_CARD_LANGUAGE,
          quantity,
          publicPrice: defaultPublicPrice,
        } as BulkCardFormDataInventory);
      }
    },
    [variant, append]
  );

  const removeCard = useCallback(
    (index: number) => {
      remove(index);
    },
    [remove]
  );

  const updateSelectedCard = useCallback(
    (index: number, cardGuid: string) => {
      const currentField = fields[index];
      if (currentField) {
        update(index, {
          ...currentField,
          selectedCardGuid: cardGuid,
        } as BulkCardFormData);
      }
    },
    [fields, update]
  );

  const initializeCards = useCallback(
    (results: BulkCardResult[]) => {
      form.setValue('cards', []);

      results.forEach((result) => {
        if (result.bestMatch && !result.error) {
          addCard(result);
        }
      });
    },
    [form, addCard]
  );

  const resetForm = useCallback(() => {
    form.reset({
      searchText: '',
      cards: [],
    });
  }, [form]);

  return {
    form,
    fields,
    addCard,
    removeCard,
    updateSelectedCard,
    initializeCards,
    resetForm,
  };
}
