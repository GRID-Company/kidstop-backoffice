import { TCGType } from '@/lib/types/tcg.types';
import { CardCondition } from '@/lib/types/card.types';
import { CardLanguage, CardListFormat } from '@/lib/api/schema-types';
import { ILanguagePrint } from '@/lib/types/language.types';

export type BulkSearchVariant = 'purchases' | 'inventory';

export interface BulkCardInventoryData {
  guid: string;
  condition: CardCondition;
  stock: number;
  purchasePrice: number | null;
  sellPrice: number | null;
}

export interface BulkCardMetrics {
  referencePrice: number | null;
  stock: number;
  lastSaleDate: string | null;
  avgDaysInInventory: number;
  wishlistCount: number;
}

export interface BulkCardVariantMetrics {
  condition: string;
  stock: number;
  lastSellDate: string | null;
  avgDaysInInventory: number | null;
  wishlistCount: number;
}

export interface BulkCardDetailMetrics {
  variantsMetrics: BulkCardVariantMetrics[];
  ungradedPrice: number | null;
  gradedPriceSeven: number | null;
  gradedPriceEightOrAbove: number | null;
}

export interface BulkCardData {
  guid: string;
  name: string;
  edition: string;
  collectorNumber: string;
  isFoil?: boolean;
  rarity?: string;
  variant?: string | null;
  language?: string;
  sellPrice: number | null;
  totalStock: number;
  availableStock?: boolean;
  imageUri: string | null;
  type?: string | null;
  hp?: string | null;
  stage?: string | null;
  matchedLanguage?: CardLanguage | null;
  languagePrints?: ILanguagePrint[] | null;
  inventoryCards: BulkCardInventoryData[];
  referencePrice: number | null;
  cardMetrics?: BulkCardDetailMetrics | null;
}

export interface BulkCardResult {
  originalLine: string;
  parsedQuantity?: number | null;
  parsedName: string | null;
  parsedSet: string | null;
  parsedNumber: string | null;
  bestMatch: BulkCardData | null;
  relatedCards: BulkCardData[];
  error: string | null;
}

export interface BulkCardFormDataPurchases {
  selectedCardGuid: string;
  condition: CardCondition;
  language: import('@/lib/api/schema-types').CardLanguage;
  quantity: number;
  offerPrice: number;
}

export interface BulkCardFormDataInventory {
  selectedCardGuid: string;
  condition: CardCondition;
  language: import('@/lib/api/schema-types').CardLanguage;
  quantity: number;
  publicPrice: number;
}

export type BulkCardFormData =
  | BulkCardFormDataPurchases
  | BulkCardFormDataInventory;

export interface BulkSearchFormDataPurchases {
  searchText: string;
  cards: BulkCardFormDataPurchases[];
}

export interface BulkSearchFormDataInventory {
  searchText: string;
  cards: BulkCardFormDataInventory[];
}

export type BulkSearchFormData =
  | BulkSearchFormDataPurchases
  | BulkSearchFormDataInventory;

export interface BulkCardSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  isLoading: boolean;
  tcgType: TCGType;
  format: CardListFormat;
  onFormatChange: (format: CardListFormat) => void;
  isDisabled?: boolean;
}

export interface BulkCardSearchResultsProps {
  results: BulkCardResult[];
  variant: BulkSearchVariant;
  tcgType: TCGType;
  isLoading: boolean;
  onRemove?: (index: number) => void;
}

export interface BulkCardResultCardProps {
  result: BulkCardResult;
  index: number;
  variant: BulkSearchVariant;
  tcgType: TCGType;
  onRemove?: () => void;
}

export interface BulkCardRelatedSelectorProps {
  relatedCards: BulkCardData[];
  selectedCardGuid: string;
  onSelect: (cardGuid: string) => void;
  tcgType: TCGType;
}

export interface BulkCardFormControlsProps {
  variant: BulkSearchVariant;
  index: number;
  selectedCard: BulkCardData | null;
  tcgType: TCGType;
}

export interface BulkCardSearchPurchasesProps {
  variant: 'purchases';
  onConfirm: (
    data: BulkSearchFormDataPurchases,
    results: BulkCardResult[]
  ) => void;
  onCancel: () => void;
  isOpen?: boolean;
}

export interface BulkCardSearchInventoryProps {
  variant: 'inventory';
  onConfirm: (
    data: BulkSearchFormDataInventory,
    results: BulkCardResult[]
  ) => void;
  onCancel: () => void;
  isOpen?: boolean;
}

export type BulkCardSearchProps =
  | BulkCardSearchPurchasesProps
  | BulkCardSearchInventoryProps;

export interface BulkCardSearchResultsHandle {
  scrollToFirstUnconfigured: () => void;
}
