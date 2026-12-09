import { PokemonCardInternalListQuery } from '@/lib/api/generated/catalog-pokemon.generated';
import { MagicCardInternalListQuery } from '@/lib/api/generated/catalog-magic.generated';
import { ICardVariant, IPokemonCard, IMagicCard } from '../../domain/types';
import { CardLanguage } from '@/lib/api/schema-types';
import { resolveLanguagePrint } from '@/lib/types/language.types';
import { CardPriceFormData } from '../forms/card-price.form.schema';

type PokemonCardInternalItem = NonNullable<
  NonNullable<
    PokemonCardInternalListQuery['pokemonCardInternalList']['data']
  >[number]
>;

type MagicCardInternalItem = NonNullable<
  NonNullable<
    MagicCardInternalListQuery['magicCardInternalList']['data']
  >[number]
>;

export function toUpdateCardPricePayload(
  data: CardPriceFormData,
  variantId: string
) {
  return {
    updateCardPriceInput: {
      variantId,
      condition: data.condition,
      buyPrice: data.buyPrice,
      sellPrice: data.sellPrice,
    },
  };
}

export function toCardPriceFormDefaults(
  variant: ICardVariant
): CardPriceFormData {
  return {
    condition: variant.condition,
    buyPrice: variant.buyPrice,
    sellPrice: variant.sellPrice,
  };
}

export function toPokemonCard(item: PokemonCardInternalItem): IPokemonCard {
  return {
    guid: item.guid,
    name: item.name,
    language: item.language ?? null,
    cardNumber: item.cardNumber ?? null,
    setName: item.setName ?? null,
    setCode: item.setCode ?? null,
    variant: item.variant ?? null,
    sellPrice: item.sellPrice ?? null,
    availableStock: item.availableStock,
    totalStock: item.totalStock,
    imageUri: item.imageUri ?? null,
    moreImages: item.moreImages ?? null,
    releaseDate: item.releaseDate ?? null,
    type: item.type ?? null,
    hp: item.hp ?? null,
    stage: item.stage ?? null,
    cardText: item.cardText ?? null,
    artist: item.artist ?? null,
    variants: (item.inventoryCards ?? []).map((ic) => ({
      guid: ic.guid,
      condition: ic.condition,
      stock: ic.stock,
      purchasePrice: ic.purchasePrice ?? null,
      sellPrice: ic.sellPrice ?? null,
    })),
  };
}

export function toMagicCard(item: MagicCardInternalItem): IMagicCard {
  const matchedPrint = resolveLanguagePrint(
    item.languagePrints,
    item.matchedLanguage
  );
  return {
    guid: item.guid,
    name: matchedPrint?.name ?? item.name,
    language: item.language ?? null,
    edition: item.edition ?? null,
    collectorNumber: item.collectorNumber ?? null,
    isFoil: item.isFoil,
    rarity: null,
    sellPrice: item.sellPrice ?? null,
    availableStock: item.availableStock,
    totalStock: item.totalStock,
    imageUri: matchedPrint?.imageUri ?? item.imageUri ?? null,
    matchedLanguage: item.matchedLanguage,
    languagePrints: item.languagePrints,
    variants: (item.inventoryCards ?? []).map((ic) => ({
      guid: ic.guid,
      condition: ic.condition,
      stock: ic.stock,
      purchasePrice: ic.purchasePrice ?? null,
      sellPrice: ic.sellPrice ?? null,
      language: (ic.language ?? null) as CardLanguage | null,
      name: ic.name ?? null,
      imageUri: ic.imageUri ?? null,
    })),
  };
}
