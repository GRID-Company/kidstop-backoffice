import { useCallback, useState, useEffect } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { TCGType, TCG_TYPES } from '@/lib/types/tcg.types';
import { CardCondition } from '@/lib/types/card.types';
import {
  MagicBatchCardSearchDocument,
  MagicBatchCardSearchQuery,
} from '@/lib/api/generated/catalog-magic.generated';
import {
  PokemonBatchCardSearchDocument,
  PokemonBatchCardSearchQuery,
} from '@/lib/api/generated/catalog-pokemon.generated';
import { resolveLanguagePrint } from '@/lib/types/language.types';
import { CardListFormat } from '@/lib/api/schema-types';
import { translateGraphQLError } from '@/lib/utils/graphql-error-handler';
import { BulkCardResult, BulkCardData, BulkCardInventoryData } from '../types';

const BULK_SEARCH_ERROR_MESSAGE =
  'No se pudo completar la búsqueda de cartas. Por favor, intenta de nuevo.';

const UNPARSED_LINE_ERROR = 'La línea no coincide con el formato seleccionado';

const toUnparsedResult = (line: string): BulkCardResult => ({
  originalLine: line,
  parsedQuantity: null,
  parsedName: null,
  parsedSet: null,
  parsedNumber: null,
  bestMatch: null,
  relatedCards: [],
  error: UNPARSED_LINE_ERROR,
});

interface UseBulkCardSearchReturn {
  search: (
    searchText: string,
    tcgType: TCGType,
    format?: CardListFormat
  ) => Promise<void>;
  results: BulkCardResult[];
  loading: boolean;
  error: string | null;
  successfulCount: number;
  totalCount: number;
  reset: () => void;
}

type MagicCard = NonNullable<
  NonNullable<
    MagicBatchCardSearchQuery['magicBatchCardSearch']
  >['results'][number]['bestMatch']
>;
type PokemonCard = NonNullable<
  NonNullable<
    PokemonBatchCardSearchQuery['pokemonBatchCardSearch']
  >['results'][number]['bestMatch']
>;
type MagicRelatedCard = NonNullable<
  MagicBatchCardSearchQuery['magicBatchCardSearch']
>['results'][number]['relatedCards'][number];
type PokemonRelatedCard = NonNullable<
  PokemonBatchCardSearchQuery['pokemonBatchCardSearch']
>['results'][number]['relatedCards'][number];

const mapMagicCardToBulkCardData = (card: MagicCard): BulkCardData => {
  const inventoryCards: BulkCardInventoryData[] =
    card.cardMetrics?.variantsMetrics?.map((variant) => ({
      guid: `${card.guid}-${variant.condition}`,
      condition: variant.condition as CardCondition,
      stock: variant.stock,
      purchasePrice: null,
      sellPrice: null,
    })) || [];

  const matchedPrint = resolveLanguagePrint(
    card.languagePrints,
    card.matchedLanguage
  );

  return {
    guid: card.guid,
    name: matchedPrint?.name ?? card.name,
    edition: card.edition || '',
    collectorNumber: card.collectorNumber || '',
    isFoil: card.isFoil,
    language: card.language,
    sellPrice: card.sellPrice,
    totalStock: card.totalStock,
    imageUri: matchedPrint?.imageUri ?? card.imageUri,
    matchedLanguage: card.matchedLanguage,
    languagePrints: card.languagePrints,
    inventoryCards,
    referencePrice: card.cardMetrics?.priceRetail || null,
  };
};

const mapPokemonCardToBulkCardData = (card: PokemonCard): BulkCardData => {
  const inventoryCards: BulkCardInventoryData[] =
    card.cardMetrics?.variantsMetrics?.map((variant) => ({
      guid: `${card.guid}-${variant.condition}`,
      condition: variant.condition as CardCondition,
      stock: variant.stock,
      purchasePrice: null,
      sellPrice: null,
    })) || [];

  return {
    guid: card.guid,
    name: card.name,
    edition: card.setName || '',
    collectorNumber: card.cardNumber || '',
    variant: card.variant,
    type: card.type,
    hp: card.hp,
    stage: card.stage,
    language: card.language,
    sellPrice: card.sellPrice,
    totalStock: card.totalStock,
    availableStock: card.availableStock,
    imageUri: card.imageUri,
    inventoryCards,
    referencePrice: card.cardMetrics?.ungradedPrice || null,
    cardMetrics: card.cardMetrics
      ? {
          variantsMetrics:
            card.cardMetrics.variantsMetrics?.map((v) => ({
              condition: v.condition,
              stock: v.stock,
              lastSellDate: v.lastSellDate as string | null,
              avgDaysInInventory: v.avgDaysInInventory ?? null,
              wishlistCount: v.wishlistCount,
            })) || [],
          ungradedPrice: card.cardMetrics.ungradedPrice,
          gradedPriceSeven: card.cardMetrics.gradedPriceSeven,
          gradedPriceEightOrAbove: card.cardMetrics.gradedPriceEightOrAbove,
        }
      : null,
  };
};

const mapMagicRelatedCardToBulkCardData = (
  card: MagicRelatedCard
): BulkCardData => {
  const matchedPrint = resolveLanguagePrint(
    card.languagePrints,
    card.matchedLanguage
  );

  return {
    guid: card.guid,
    name: matchedPrint?.name ?? card.name,
    edition: card.edition || '',
    collectorNumber: card.collectorNumber || '',
    isFoil: card.isFoil,
    language: card.language,
    sellPrice: card.sellPrice,
    totalStock: card.totalStock,
    imageUri: matchedPrint?.imageUri ?? card.imageUri,
    matchedLanguage: card.matchedLanguage,
    languagePrints: card.languagePrints,
    inventoryCards: [],
    referencePrice: null,
  };
};

const mapPokemonRelatedCardToBulkCardData = (
  card: PokemonRelatedCard
): BulkCardData => {
  return {
    guid: card.guid,
    name: card.name,
    edition: card.setName || '',
    collectorNumber: card.cardNumber || '',
    variant: card.variant,
    type: card.type,
    hp: card.hp,
    stage: card.stage,
    language: card.language,
    sellPrice: card.sellPrice,
    totalStock: card.totalStock,
    availableStock: card.availableStock,
    imageUri: card.imageUri,
    inventoryCards: [],
    referencePrice: null,
    cardMetrics: card.cardMetrics
      ? {
          variantsMetrics:
            card.cardMetrics.variantsMetrics?.map((v) => ({
              condition: v.condition,
              stock: v.stock,
              lastSellDate: v.lastSellDate as string | null,
              avgDaysInInventory: v.avgDaysInInventory ?? null,
              wishlistCount: v.wishlistCount,
            })) || [],
          ungradedPrice: card.cardMetrics.ungradedPrice,
          gradedPriceSeven: card.cardMetrics.gradedPriceSeven,
          gradedPriceEightOrAbove: card.cardMetrics.gradedPriceEightOrAbove,
        }
      : null,
  };
};

/**
 * Hook for performing bulk card searches across Pokemon and Magic TCG catalogs.
 * Manages search state, results, and metrics (successful/total counts).
 *
 * @returns Object containing search function, results, loading state, error state,
 *          success metrics, and reset function
 *
 * @example
 * const { search, results, loading, successfulCount, totalCount } = useBulkCardSearch();
 * await search("4 Charizard\n2 Pikachu", TCG_TYPES.POKEMON);
 */
export function useBulkCardSearch(): UseBulkCardSearchReturn {
  const [results, setResults] = useState<BulkCardResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successfulCount, setSuccessfulCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);

  const [
    searchMagic,
    { data: magicData, loading: magicLoading, error: magicError },
  ] = useLazyQuery(MagicBatchCardSearchDocument, {
    fetchPolicy: 'network-only',
  });

  const [
    searchPokemon,
    { data: pokemonData, loading: pokemonLoading, error: pokemonError },
  ] = useLazyQuery(PokemonBatchCardSearchDocument, {
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (magicData?.magicBatchCardSearch?.results) {
      const mappedResults: BulkCardResult[] =
        magicData.magicBatchCardSearch.results.map((result) => ({
          originalLine: result.originalLine,
          parsedQuantity: result.parsedQuantity,
          parsedName: result.parsedName,
          parsedSet: result.parsedSet,
          parsedNumber: result.parsedNumber,
          bestMatch: result.bestMatch
            ? mapMagicCardToBulkCardData(result.bestMatch)
            : null,
          relatedCards:
            result.relatedCards?.map(mapMagicRelatedCardToBulkCardData) || [],
          error: result.error,
        }));
      const unparsedResults = (
        magicData.magicBatchCardSearch.unparsedLines ?? []
      ).map(toUnparsedResult);
      setResults([...mappedResults, ...unparsedResults]);
      setSuccessfulCount(magicData.magicBatchCardSearch.successfulCount ?? 0);
      setTotalCount(magicData.magicBatchCardSearch.totalCount ?? 0);
      setError(null);
    }
  }, [magicData]);

  useEffect(() => {
    if (pokemonData?.pokemonBatchCardSearch?.results) {
      const mappedResults: BulkCardResult[] =
        pokemonData.pokemonBatchCardSearch.results.map((result) => ({
          originalLine: result.originalLine,
          parsedQuantity: result.parsedQuantity,
          parsedName: result.parsedName,
          parsedSet: result.parsedSet,
          parsedNumber: result.parsedNumber,
          bestMatch: result.bestMatch
            ? mapPokemonCardToBulkCardData(result.bestMatch)
            : null,
          relatedCards:
            result.relatedCards?.map(mapPokemonRelatedCardToBulkCardData) || [],
          error: result.error,
        }));
      const unparsedResults = (
        pokemonData.pokemonBatchCardSearch.unparsedLines ?? []
      ).map(toUnparsedResult);
      setResults([...mappedResults, ...unparsedResults]);
      setSuccessfulCount(
        pokemonData.pokemonBatchCardSearch.successfulCount ?? 0
      );
      setTotalCount(pokemonData.pokemonBatchCardSearch.totalCount ?? 0);
      setError(null);
    }
  }, [pokemonData]);

  useEffect(() => {
    if (magicError) {
      setError(translateGraphQLError(magicError, BULK_SEARCH_ERROR_MESSAGE));
      setResults([]);
    }
  }, [magicError]);

  useEffect(() => {
    if (pokemonError) {
      setError(translateGraphQLError(pokemonError, BULK_SEARCH_ERROR_MESSAGE));
      setResults([]);
    }
  }, [pokemonError]);

  const search = useCallback(
    async (searchText: string, tcgType: TCGType, format?: CardListFormat) => {
      if (!searchText.trim()) {
        setResults([]);
        setError(null);
        return;
      }

      if (tcgType === TCG_TYPES.MAGIC) {
        await searchMagic({
          variables: {
            input: {
              searchText: searchText.trim(),
              format: format ?? CardListFormat.Moxfield,
              withCardsMetrics: true,
            },
          },
        });
      } else if (tcgType === TCG_TYPES.POKEMON) {
        await searchPokemon({
          variables: {
            input: {
              searchText: searchText.trim(),
              format: format ?? CardListFormat.Limitless,
              withCardsMetrics: true,
            },
          },
        });
      }
    },
    [searchMagic, searchPokemon]
  );

  const reset = useCallback(() => {
    setResults([]);
    setError(null);
    setSuccessfulCount(0);
    setTotalCount(0);
  }, []);

  return {
    search,
    results,
    loading: magicLoading || pokemonLoading,
    error,
    successfulCount,
    totalCount,
    reset,
  };
}
